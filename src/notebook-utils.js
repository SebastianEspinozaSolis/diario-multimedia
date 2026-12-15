export function checklistProgress(items){return {done:items.filter(item=>item.done).length,total:items.length}}
export function parseAmount(value){return value===''||value==null?null:Number(value)}
export function nextAmount(value){return (value??0)+1}
