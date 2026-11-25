/* Pure activity gates and evidence-based summary calculations. */
(function(g,f){const api=f();if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.CppLessonPlayerModel=api;})(globalThis,function(){
 function complete(activity,{lesson,progress,challenges,reviewed=[]}){
  if(activity.type==='think')return !!lesson?.think?.length;
  if(activity.type==='challenge')return !!challenges[activity.challengeId]?.completed;
  if(activity.type==='knowledge')return !!lesson?.check?.length&&!!progress?.studiedAt&&!!progress?.check;
  return reviewed.includes(activity.id);
 }
 function frontier(activities,context){const first=activities.findIndex(a=>!complete(a,context));return first<0?activities.length-1:first;}
 function clamp(activities,requested,context){const index=activities.findIndex(a=>a.id===requested);return Math.max(0,Math.min(index<0?0:index,frontier(activities,context)));}
 function results(activities,context){
  const states=activities.filter(a=>a.type==='challenge').map(a=>context.challenges[a.challengeId]).filter(Boolean);
  const review=activities.filter(a=>a.type==='challenge'&&context.challenges[a.challengeId]&&(context.challenges[a.challengeId].firstAttemptCorrect===false||context.challenges[a.challengeId].revealed)).map(a=>a.id);
  (context.correctAnswers||[]).forEach((answer,index)=>{if(context.progress?.check?.answers?.[index]!==undefined&&context.progress.check.answers[index]!==answer)review.push('concept-'+(index+1));});
  if(context.lesson?.check?.length&&!context.lesson.check.at(-1).correct)review.push('concept-2');
  return {completed:states.filter(s=>s.completed).length,first:states.filter(s=>s.firstAttemptCorrect===true).length,assisted:states.filter(s=>['solved_with_assistance','solved_with_ai'].includes(s.status)).length,revealed:states.filter(s=>s.revealed).length,review:[...new Set(review)]};
 }
 return {complete,frontier,clamp,results};
});
