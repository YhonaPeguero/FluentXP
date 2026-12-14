// Los primeros cinco índices conservan las partidas de la temporada original.
const seasonSize = missions.length
const workMissions = [...teamMissions, ...callMissions]
missions.push(...workMissions)
