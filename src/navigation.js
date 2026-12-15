const names={import:'Importar anime',home:'Inicio',library:'Mi biblioteca',airing:'En emisión',notes:'Mis notas',year:'Resumen anual',memories:'Mis recuerdos',timeline:'Línea de tiempo',collections:'Mis listas',stats:'Estadísticas',pending:'Pendientes',dropped:'Dropeados'};
export function viewName(view){return names[view]||'Inicio'}
export function locationState(location,selected=null){return {view:location.view,category:location.category||'todos',collection:location.collection||null,selected}}
