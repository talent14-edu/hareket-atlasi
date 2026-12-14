let task,type;
onmessage=async({data})=>{
 try{
  if(data.init){
   type=data.init;
   const lib=await import('./vision_bundle.mjs');
   const fs=await lib.FilesetResolver.forVisionTasks(new URL('./wasm',location.href).href);
   const opt={runningMode:'VIDEO',baseOptions:{modelAssetPath:new URL('./'+type+'_landmarker.task',location.href).href,delegate:'CPU'}};
   task=type==='face'?await lib.FaceLandmarker.createFromOptions(fs,{...opt,numFaces:1,outputFaceBlendshapes:true,minFaceDetectionConfidence:.45}):await lib.HandLandmarker.createFromOptions(fs,{...opt,numHands:2,minHandDetectionConfidence:.43,minHandPresenceConfidence:.42,minTrackingConfidence:.45});
   postMessage({ready:true});return
  }
  const r=task.detectForVideo(data.frame,data.ms);
  if(type==='hand')postMessage({hands:r.landmarks});
  else {
   const c=r.faceBlendshapes[0]?.categories,points=r.faceLandmarks[0];
   const scores=c?['eyeBlinkLeft','eyeBlinkRight'].map(n=>c.find(v=>v.categoryName===n)?.score||0):null;
   postMessage({scores,eyes:points?[points[33],points[263]]:null})
  }
 }catch(e){postMessage({error:String(e)})}finally{data.frame?.close()}
}
