import fs from 'fs';

const ascii=(buffer,start,length)=>buffer.subarray(start,start+length).toString('ascii').trim();
const numeric=(buffer,start,length)=>Number(ascii(buffer,start,length))||0;

export function parseEdfHeader(input){
  const buffer=Buffer.isBuffer(input)?input:fs.readFileSync(input);
  if(buffer.length<256)throw new Error('Invalid EDF: fixed header is incomplete.');
  const signalCount=numeric(buffer,252,4),headerBytes=numeric(buffer,184,8);
  if(!signalCount||headerBytes<256+signalCount*256||buffer.length<headerBytes)throw new Error('Invalid EDF signal header.');
  let offset=256;
  const readFields=(size)=>{const values=[];for(let i=0;i<signalCount;i++){values.push(ascii(buffer,offset,size));offset+=size}return values};
  const labels=readFields(16),transducers=readFields(80),dimensions=readFields(8),physicalMinimum=readFields(8).map(Number),physicalMaximum=readFields(8).map(Number),digitalMinimum=readFields(8).map(Number),digitalMaximum=readFields(8).map(Number),prefilters=readFields(80),samplesPerRecord=readFields(8).map(Number),reserved=readFields(32);
  const numberOfRecords=numeric(buffer,236,8),recordDuration=numeric(buffer,244,8);
  let byteOffset=headerBytes;
  const channels=labels.map((label,index)=>{
    const samples=Number(samplesPerRecord[index]||0),sampleRate=recordDuration?samples/recordDuration:0;
    const channel={index,label:label||`Signal ${index+1}`,transducer:transducers[index],physicalDimension:dimensions[index],physicalMinimum:physicalMinimum[index],physicalMaximum:physicalMaximum[index],digitalMinimum:digitalMinimum[index],digitalMaximum:digitalMaximum[index],prefilter:prefilters[index],samplesPerRecord:samples,sampleRate,dataOffsetWithinRecord:byteOffset-headerBytes,reserved:reserved[index]};
    byteOffset+=samples*2;return channel;
  });
  return{version:ascii(buffer,0,8),patientIdentification:ascii(buffer,8,80),recordingIdentification:ascii(buffer,88,80),startDate:ascii(buffer,168,8),startTime:ascii(buffer,176,8),headerBytes,numberOfRecords,recordDuration,signalCount,durationSeconds:numberOfRecords*recordDuration,bytesPerRecord:channels.reduce((sum,c)=>sum+c.samplesPerRecord*2,0),channels};
}

export function readEdfSignal(filePath,channelIndex,{startSeconds=0,durationSeconds=30,maxPoints=3000}={}){
  const file=fs.readFileSync(filePath),header=parseEdfHeader(file),channel=header.channels[Number(channelIndex)];
  if(!channel)throw new Error('EDF channel was not found.');
  const start=Math.max(0,Number(startSeconds)||0),duration=Math.min(600,Math.max(.1,Number(durationSeconds)||30));
  const firstRecord=Math.floor(start/header.recordDuration),lastRecord=Math.min(header.numberOfRecords-1,Math.ceil((start+duration)/header.recordDuration));
  const raw=[];for(let record=firstRecord;record<=lastRecord;record++){const recordStart=header.headerBytes+record*header.bytesPerRecord+channel.dataOffsetWithinRecord;for(let sample=0;sample<channel.samplesPerRecord;sample++){const t=record*header.recordDuration+sample/channel.sampleRate;if(t<start||t>start+duration)continue;const position=recordStart+sample*2;if(position+2>file.length)break;const digital=file.readInt16LE(position),digitalSpan=channel.digitalMaximum-channel.digitalMinimum,physicalSpan=channel.physicalMaximum-channel.physicalMinimum,value=digitalSpan?channel.physicalMinimum+(digital-channel.digitalMinimum)*physicalSpan/digitalSpan:digital;raw.push({t:Number(t.toFixed(5)),v:Number(value.toFixed(5))})}}
  return{header:{durationSeconds:header.durationSeconds,recordDuration:header.recordDuration},channel,points:downsampleMinMax(raw,Math.min(10000,Math.max(100,Number(maxPoints)||3000))),rawPointCount:raw.length};
}

function downsampleMinMax(points,maxPoints){if(points.length<=maxPoints)return points;const bucket=Math.ceil(points.length/(maxPoints/2)),out=[];for(let i=0;i<points.length;i+=bucket){const group=points.slice(i,i+bucket);let min=group[0],max=group[0];for(const p of group){if(p.v<min.v)min=p;if(p.v>max.v)max=p}if(min.t<=max.t)out.push(min,max);else out.push(max,min)}return out.slice(0,maxPoints)}

export function classifyChannel(label=''){const x=label.toUpperCase();if(x.includes('EEG')||/^(FP|F|C|P|O)[Z0-9]/.test(x))return'EEG';if(x.includes('EOG')||x.includes('LOC')||x.includes('ROC'))return'EOG';if(x.includes('EMG')||x.includes('CHIN')||x.includes('LEG'))return'EMG';if(x.includes('ECG')||x.includes('EKG'))return'ECG';if(x.includes('SPO2')||x.includes('SAO2'))return'SpO2';if(x.includes('FLOW')||x.includes('AIR'))return'Airflow';if(x.includes('THOR')||x.includes('CHEST'))return'Thoracic';if(x.includes('ABDO'))return'Abdominal';if(x.includes('SNORE'))return'Snore';if(x.includes('POSITION'))return'Position';return'Other'}
