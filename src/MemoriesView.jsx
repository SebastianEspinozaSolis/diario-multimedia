import React, { useMemo, useState } from 'react';
import { filterMemories } from './library';
import './memories.css';

export default function MemoriesView({works, labels, onSelect}) {
 const [category,setCategory]=useState('todos'),[year,setYear]=useState('todos'),[query,setQuery]=useState(''),[season,setSeason]=useState('todos');
 const memories=useMemo(()=>filterMemories(works,category,year,query,season),[works,category,year,query,season]);
 const years=[...new Set(works.flatMap(w=>(w.experiences||[]).map(e=>e.year).filter(y=>y!=null)))].sort((a,b)=>b-a);
 const total=works.reduce((sum,w)=>sum+(w.experiences||[]).length,0);
 return <section className="extra-view memories-view">
  <div className="eyebrow">UN PEDACITO DE TU HISTORIA</div>
  <h1>Mis recuerdos<span className="accent">.</span></h1>
  <p className="extra-intro">Tus historias, puntuaciones y comentarios, juntos en un mismo lugar.</p>
  <div className="memories-filters">
   <label>Buscar<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Título o comentario"/></label>
   <label>Categoría<select value={category} onChange={e=>setCategory(e.target.value)}><option value="todos">Todas las categorías</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Año<select value={year} onChange={e=>setYear(e.target.value)}><option value="todos">Todos los años</option><option value="sin-año">Sin año</option>{years.map(y=><option key={y} value={y}>{y}</option>)}</select></label>
   <label>Temporada<select value={season} onChange={e=>setSeason(e.target.value)}><option value="todos">Todas</option><option value="sin-temporada">Sin especificar</option><option value="invierno">Invierno</option><option value="primavera">Primavera</option><option value="verano">Verano</option><option value="otoño">Otoño</option></select></label>
  </div>
  <p className="memories-count" aria-live="polite">{memories.length} {memories.length===1?'recuerdo':'recuerdos'}</p>
  {memories.length?<div className="memory-cards">{memories.map(({work,experience})=><article className="memory-card" key={experience.id}>
   <div className="memory-card-top">{work.cover_url?<img src={work.cover_url} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/>:<div className="memory-card-placeholder" aria-hidden="true">✳</div>}<div className="memory-card-heading"><span className="memory-card-category">{labels[work.category]} · {experience.year??'Sin año'}{experience.season?` · ${experience.season}`:''}</span><h2>{work.title}</h2><span className="memory-card-status">{experience.status==='Abandonado'?'Dropeado':experience.status}</span></div>{experience.rating!=null&&<div className="memory-card-rating" aria-label={`Puntuación ${experience.rating} de 10`}>★ {experience.rating}<small> / 10</small></div>}</div>
   <div className="memory-card-note"><span>TU COMENTARIO</span><p>{experience.notes||'Sin comentario todavía.'}</p></div>
   <button className="memory-card-link" onClick={()=>onSelect(work.id)}>Ver ficha <span aria-hidden="true">↗</span></button>
  </article>)}</div>:<div className="empty small-empty"><h3>{total?'No encontramos recuerdos.':'Aquí empiezan tus recuerdos.'}</h3><p>{total?'Prueba con otros filtros o una búsqueda diferente.':'Añade un recuerdo desde la ficha de una obra para verlo aquí.'}</p></div>}
 </section>;
}
