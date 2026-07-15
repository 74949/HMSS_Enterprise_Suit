import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, GripHorizontal, LockKeyhole, Mic, MicOff, Phone, PhoneOff, Video, VideoOff } from 'lucide-react';
import { io } from 'socket.io-client';

async function getRooms(api, token) {
  const response = await fetch(`${api}/api/exchange/video-rooms`, { headers: { Authorization: `Bearer ${token}` } });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message);
  return payload.rooms || [];
}

export default function VideoConsultation({ api, token, user }) {
  const [rooms, setRooms] = useState([]);
  const [roomCode, setRoomCode] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('Ready');
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [devices, setDevices] = useState({ cameras: 0, microphones: 0 });
  const [remoteName, setRemoteName] = useState('Waiting for participant');
  const [pipPosition, setPipPosition] = useState({ x: 0, y: 0 });
  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const localStream = useRef(null);
  const remoteStream = useRef(null);
  const socket = useRef(null);
  const peer = useRef(null);
  const targetSocketId = useRef(null);
  const pendingIce = useRef([]);
  const activeRoom = useRef('');
  const videoStage = useRef(null);
  const localTile = useRef(null);
  const pipDrag = useRef(null);
  const secure = window.isSecureContext || ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const mediaSupported = Boolean(navigator.mediaDevices?.getUserMedia && window.RTCPeerConnection);

  const stop = useCallback((update = true) => {
    if (socket.current && activeRoom.current) socket.current.emit('vc22:leave', { roomCode: activeRoom.current });
    socket.current?.disconnect();
    socket.current = null;
    peer.current?.close();
    peer.current = null;
    targetSocketId.current = null;
    pendingIce.current = [];
    localStream.current?.getTracks().forEach(track => track.stop());
    localStream.current = null;
    remoteStream.current = null;
    setRemoteName('Waiting for participant');
    setPipPosition({ x: 0, y: 0 });
    activeRoom.current = '';
    if (localVideo.current) localVideo.current.srcObject = null;
    if (remoteVideo.current) remoteVideo.current.srcObject = null;
    setInCall(false);
    setMuted(false);
    setCameraOff(false);
    if (update) setStatus('Call ended');
  }, []);

  useEffect(() => {
    Promise.all([
      fetch(`${api}/api/health/live`).then(response => { if (!response.ok) throw new Error('Backend health check failed.'); return response.json(); }),
      getRooms(api, token)
    ]).then(([, list]) => {
      setBackendOnline(true);
      setRooms(list);
      if (list[0]) setRoomCode(list[0].room_code);
    }).catch(() => {
      setBackendOnline(false);
      setError('HMSS backend is offline. Start PostgreSQL and npm run dev, then refresh this page.');
    });
    if (navigator.mediaDevices?.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(list => setDevices({
      cameras: list.filter(device => device.kind === 'videoinput').length,
      microphones: list.filter(device => device.kind === 'audioinput').length
    })).catch(() => {});
    return () => stop(false);
  }, [api, token, stop]);

  function iceServers() {
    const servers = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
    if (import.meta.env.VITE_TURN_URL) servers.push({
      urls: import.meta.env.VITE_TURN_URL.split(',').map(value => value.trim()),
      username: import.meta.env.VITE_TURN_USERNAME || '',
      credential: import.meta.env.VITE_TURN_CREDENTIAL || ''
    });
    return servers;
  }

  function showRemoteStream(stream) {
    if (!remoteVideo.current) return;
    remoteVideo.current.srcObject = stream;
    remoteVideo.current.play().catch(() => setStatus('Tap the remote video once to enable sound'));
  }

  function createPeer(remoteSocketId) {
    peer.current?.close();
    targetSocketId.current = remoteSocketId;
    remoteStream.current = new MediaStream();
    showRemoteStream(remoteStream.current);
    const connection = new RTCPeerConnection({ iceServers: iceServers(), iceCandidatePoolSize: 10 });
    localStream.current?.getTracks().forEach(track => connection.addTrack(track, localStream.current));
    connection.ontrack = event => {
      if (event.streams?.[0]) {
        remoteStream.current = event.streams[0];
      } else if (event.track && !remoteStream.current.getTracks().some(track => track.id === event.track.id)) {
        remoteStream.current.addTrack(event.track);
      }
      showRemoteStream(remoteStream.current);
      setStatus('Connected');
    };
    connection.onicecandidate = event => {
      if (event.candidate && targetSocketId.current) socket.current?.emit('vc22:ice', {
        roomCode: activeRoom.current,
        target: targetSocketId.current,
        candidate: event.candidate.toJSON ? event.candidate.toJSON() : event.candidate
      });
    };
    connection.oniceconnectionstatechange = () => {
      const state = connection.iceConnectionState;
      if (state === 'connected' || state === 'completed') setStatus('Connected');
      if (state === 'failed') {
        setStatus('Connection failed');
        setError('The devices could not establish a media path. Confirm both use the same Wi-Fi; for different networks configure the TURN settings in frontend/.env.');
      }
    };
    connection.onconnectionstatechange = () => {
      if (connection.connectionState === 'disconnected') setStatus('Reconnecting…');
      if (connection.connectionState === 'closed') setStatus('Call ended');
    };
    peer.current = connection;
    return connection;
  }

  async function flushIce() {
    if (!peer.current?.remoteDescription) return;
    while (pendingIce.current.length) {
      try { await peer.current.addIceCandidate(pendingIce.current.shift()); }
      catch (candidateError) { console.warn('Ignored invalid ICE candidate', candidateError); }
    }
  }

  async function makeOffer(remoteSocketId, remoteUser) {
    setRemoteName(remoteUser?.name || 'Remote participant');
    const connection = createPeer(remoteSocketId);
    const offer = await connection.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
    await connection.setLocalDescription(offer);
    socket.current.emit('vc22:offer', { roomCode: activeRoom.current, target: remoteSocketId, description: connection.localDescription });
    setStatus(`Calling ${remoteUser?.name || 'participant'}…`);
  }

  async function handleSignal(action) {
    try { await action(); }
    catch (signalError) {
      console.error(signalError);
      setError(`Video negotiation failed: ${signalError.message}`);
    }
  }

  async function join() {
    if (inCall) return;
    if (!backendOnline) return setError('HMSS backend is offline. Start PostgreSQL and npm run dev, then refresh this page.');
    if (!roomCode) return setError('Select a room code.');
    if (!consent) return setError('Participant consent is required.');
    if (!secure) return setError('Camera, fingerprint and WebRTC require HTTPS on phones/tablets. Open the HTTPS HMSS address.');
    if (!mediaSupported) return setError('Camera/WebRTC is unavailable. Use an updated Chrome, Edge or Safari browser and allow camera permissions.');
    try {
      setError('');
      setStatus('Requesting camera and microphone…');
      localStream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (localVideo.current) {
        localVideo.current.srcObject = localStream.current;
        await localVideo.current.play().catch(() => {});
      }
      activeRoom.current = roomCode;
      const signalSocket = io(window.location.origin, { auth: { token }, transports: ['polling', 'websocket'], upgrade: true, reconnection: true, timeout: 10000, reconnectionAttempts: 8 });
      socket.current = signalSocket;
      signalSocket.on('connect_error', e => setError(`Video signalling failed: ${e.message}`));
      signalSocket.on('disconnect', reason => { if (reason !== 'io client disconnect') setStatus('Signalling reconnecting…'); });
      signalSocket.on('connect', () => {
        setStatus('Joining room…');
        signalSocket.timeout(10000).emit('vc22:join', { roomCode: activeRoom.current, consent: true }, (timeoutError, result) => {
          if (timeoutError) {
            setError('The backend did not acknowledge the room join. Confirm port 5000 is running, then retry.');
            return stop(false);
          }
          if (!result?.ok) {
            setError(result?.message || 'Unable to join this video room.');
            return stop(false);
          }
          setInCall(true);
          setStatus(result.participants?.length ? 'Connecting to participant…' : 'Waiting for another participant…');
        });
      });
      signalSocket.on('vc22:participant-joined', payload => handleSignal(() => makeOffer(payload.socketId, payload.user)));
      signalSocket.on('vc22:offer', payload => handleSignal(async () => {
        setRemoteName(payload.user?.name || 'Remote participant');
        const connection = createPeer(payload.from);
        await connection.setRemoteDescription(payload.description);
        await flushIce();
        const answer = await connection.createAnswer();
        await connection.setLocalDescription(answer);
        signalSocket.emit('vc22:answer', { roomCode: activeRoom.current, target: payload.from, description: connection.localDescription });
        setStatus(`Connecting to ${payload.user?.name || 'participant'}…`);
      }));
      signalSocket.on('vc22:answer', payload => handleSignal(async () => {
        targetSocketId.current = payload.from;
        if (!peer.current) throw new Error('Call connection was not initialized. Please leave and rejoin.');
        await peer.current.setRemoteDescription(payload.description);
        await flushIce();
      }));
      signalSocket.on('vc22:ice', payload => handleSignal(async () => {
        targetSocketId.current = payload.from;
        if (!payload.candidate) return;
        if (peer.current?.remoteDescription) await peer.current.addIceCandidate(payload.candidate);
        else pendingIce.current.push(payload.candidate);
      }));
      signalSocket.on('vc22:participant-left', () => {
        if (remoteVideo.current) remoteVideo.current.srcObject = null;
        peer.current?.close();
        peer.current = null;
        targetSocketId.current = null;
        pendingIce.current = [];
        setRemoteName('Waiting for participant');
        setStatus('Other participant left — waiting…');
      });
    } catch (mediaError) {
      const messages = {
        NotAllowedError: 'Camera or microphone permission was denied. Allow both in browser settings and try again.',
        NotFoundError: 'No camera or microphone was found on this device.',
        NotReadableError: 'The camera or microphone is being used by another application. Close it and try again.',
        OverconstrainedError: 'This camera cannot provide the requested video settings.'
      };
      setError(messages[mediaError.name] || mediaError.message);
      stop(false);
    }
  }

  function toggleMute() {
    const next = !muted;
    localStream.current?.getAudioTracks().forEach(track => { track.enabled = !next; });
    setMuted(next);
  }

  function toggleCamera() {
    const next = !cameraOff;
    localStream.current?.getVideoTracks().forEach(track => { track.enabled = !next; });
    setCameraOff(next);
  }

  function startPipDrag(event) {
    if (!window.matchMedia('(max-width: 1050px)').matches) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pipDrag.current = { startX: event.clientX, startY: event.clientY, originX: pipPosition.x, originY: pipPosition.y };
  }

  function movePip(event) {
    if (!pipDrag.current || !videoStage.current || !localTile.current) return;
    const stage = videoStage.current.getBoundingClientRect();
    const tile = localTile.current.getBoundingClientRect();
    const nextX = pipDrag.current.originX + event.clientX - pipDrag.current.startX;
    const nextY = pipDrag.current.originY + event.clientY - pipDrag.current.startY;
    const limitX = Math.max(0, stage.width - tile.width - 24);
    const limitY = Math.max(0, stage.height - tile.height - 24);
    setPipPosition({ x: Math.max(-limitX, Math.min(0, nextX)), y: Math.max(-limitY, Math.min(0, nextY)) });
  }

  function endPipDrag(event) {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    pipDrag.current = null;
  }

  return <div className="video-consultation">
    <section className="video-toolbar card"><div><h2>Secure video consultation</h2><p>Real-time WebRTC room for HMSS clinicians and authorised participants.</p></div><label>Room<select value={roomCode} disabled={inCall} onChange={event => setRoomCode(event.target.value)}><option value="">Select room</option>{rooms.map(room => <option key={room.id} value={room.room_code}>{room.room_code} · {room.title}</option>)}</select></label><label className="consent-check"><input type="checkbox" checked={consent} disabled={inCall} onChange={event => setConsent(event.target.checked)}/><span>I confirm participant consent for this consultation.</span></label></section>
    {!secure && <div className="secure-context-warning"><LockKeyhole/><div><b>HTTPS required on this device</b><p>You opened {window.location.origin}. Use the HTTPS Phase 22 address to enable camera, fingerprint/passkey and WebRTC.</p></div></div>}
    <div className="clinical-warning"><Camera/><p>Backend: <b>{backendOnline ? 'Online' : 'Offline'}</b> · Cameras detected: <b>{devices.cameras}</b> · Microphones detected: <b>{devices.microphones}</b></p></div>
    {error && <div className="error banner">{error}</div>}
    <section className="video-stage" ref={videoStage}><article className="participant-tile remote-video"><video ref={remoteVideo} autoPlay playsInline onClick={event => event.currentTarget.play()}/><div className="participant-label"><i className={inCall ? 'online' : ''}/><span>{remoteName}</span></div></article><article ref={localTile} className="participant-tile local-video" style={{'--pip-x': `${pipPosition.x}px`, '--pip-y': `${pipPosition.y}px`}} onPointerDown={startPipDrag} onPointerMove={movePip} onPointerUp={endPipDrag} onPointerCancel={endPipDrag}><div className="pip-handle"><GripHorizontal/>Drag self view</div><video ref={localVideo} autoPlay muted playsInline/><div className="participant-label"><i className={inCall ? 'online' : ''}/><span>{user.name} · You</span></div></article></section>
    <section className="call-controls"><button onClick={join} className="join-call" disabled={!secure || !mediaSupported || !backendOnline || inCall}><Phone/>Join</button><button onClick={toggleMute} disabled={!inCall}>{muted ? <MicOff/> : <Mic/>}</button><button onClick={toggleCamera} disabled={!inCall}>{cameraOff ? <VideoOff/> : <Video/>}</button><button onClick={() => stop()} className="end-call" disabled={!inCall}><PhoneOff/>End</button><strong>{status}</strong></section>
    <div className="clinical-warning"><Camera/><p>Both participants must select the same room and open the exact same HTTPS HMSS hostname. Same-Wi-Fi calls work directly; calls across different networks require a configured TURN server.</p></div>
  </div>;
}
