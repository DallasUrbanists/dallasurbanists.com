// The film's final subtitle cues accompany the credits, after the last narration.
export const creditCues=[
  [2289.60,'[Piano music continues]','[Continúa la música de piano]',2293.0],
  [2309.61,'Good, good.','Bien, bien.',2310.81],
  [2310.93,'Enjoying the cooler weather?','¿Qué tal el clima más fresco?',2312.65],
  [2313.18,'Nice. Yeah.','Qué bien. Sí.',2314.6],
  [2315.96,'Yeah, have a nice Sunday.','Sí, que tenga un buen domingo.',2317.24],
  [2317.26,'Thank you.','Gracias.',2318.35],
  [2318.36,'[chuckles]','[ríe]',2319.49],
  [2319.66,'[Street sounds and piano music]','[Ruido de la calle y música de piano]',2323.65],
  [2329.60,'[Music fades out]','[La música se desvanece]',2333.58]
]

// Keep the web transcript, text downloads and data release in the same order.
export const creditPassages=creditCues.map(([t,en,es,end])=>({t,en,es,end,speaker:'',credit:true}))
