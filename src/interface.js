/* A control keeps its action color when its label or language changes. */
;(()=>{
 const gamePiece='.card,.back,.pack,.netCol,.finishChoice,.targetList button,.seatTabs button,[data-card]'
 const cancels='#rateCancel,#cancel,#rename [type=button],#unlink16,#restart,#reissue,#ready[aria-pressed=true]'
 const confirms='#rateSave,#ok,#ackPair,#rename .primary,#startTable,#drawNow,#next,#goNext,#ready,#create,#join,#dealRoom,#saveRules,#saveSeat,#authorize,#resume,#wait,#pause,#robot,#pull,#away,#action,#reveal,#win16,#pickupWin'

 function assign(button){
  if(button.closest('#clubHome')||button.matches(gamePiece)){
   delete button.dataset.actionRole
   return
  }
  button.dataset.actionRole=button.matches(cancels)?'cancel':button.matches(confirms)?'confirm':'info'
 }
 function update(node){
  if(node.nodeType!==Node.ELEMENT_NODE)return
  if(node.matches('button'))assign(node)
  for(const button of node.querySelectorAll('button'))assign(button)
 }
 update(document.body)
 new MutationObserver(records=>{
  for(const change of records){
   if(change.type==='attributes'){
    if(change.target.matches('button'))assign(change.target)
   }else for(const node of change.addedNodes)update(node)
  }
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','class','id','data-card']})
})()
