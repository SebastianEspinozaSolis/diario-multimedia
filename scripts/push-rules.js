export function isDue(next,now){return !!next && Number.isInteger(next.episode) && next.airingAt>now && next.airingAt<=now+3600}
export function trustedEndpoint(endpoint){try{const u=new URL(endpoint);return u.protocol==='https:'&&['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))}catch{return false}}
