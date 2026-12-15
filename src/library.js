export function filterWorks(works, query, category, year, tag='todos', view='todos') {
 const q = query.trim().toLocaleLowerCase();
 return works.filter(w => (!q || w.title.toLocaleLowerCase().includes(q)) && (category === 'todos' || w.category === category) && (year === 'todos' || (year === 'sin-año' ? !w.experiences?.length || w.experiences.some(e => e.year == null) : w.experiences?.some(e => String(e.year) === year))) && (tag === 'todos' || (w.tags || []).some(t=>t.toLocaleLowerCase()===tag.toLocaleLowerCase())) && (view !== 'sin-pendientes' || currentStatus(w) !== 'Pendiente') && (view !== 'favoritos' || w.favorite));
}
export function currentStatus(work) {
 const last=[...(work.experiences||[])].sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''))[0];
 return last?.status==='Abandonado'?'Dropeado':last?.status||null;
}
export function timeline(works) {
 const groups=new Map();
 for(const work of works) for(const experience of work.experiences||[]) {const key=experience.year??null; if(!groups.has(key))groups.set(key,[]); groups.get(key).push({work,experience});}
 return [...groups].sort(([a],[b])=>a===null?1:b===null?-1:b-a).map(([year,items])=>({year,items}));
}
export function summary(works,year) {
 const matching=works.flatMap(work=>(work.experiences||[]).filter(e=>year==='todos'||e.year===Number(year)).map(experience=>({work,experience})));
 const completed=new Set(matching.filter(x=>x.experience.status==='Completado').map(x=>x.work.id)).size;
 const ratings=matching.map(x=>x.experience.rating).filter(x=>x!=null);
 const unique=new Map(matching.map(x=>[x.work.id,x.work])); const categories={};
 for(const work of unique.values()) categories[work.category]=(categories[work.category]||0)+1;
 return {completed,average:ratings.length?ratings.reduce((a,b)=>a+b,0)/ratings.length:null,categories,count:unique.size};
}
