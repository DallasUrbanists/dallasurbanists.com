// YouTube description and English/Spanish subtitle tracks for 7TEzV22Auws.
// Title cards start before the first spoken passage of each chapter.
export const chapterStarts=[103,411,614,859,1842]
export const conclusion=2166,credits=2289,duration=2333.641
const markers=[...chapterStarts,conclusion,credits]

// A search for a chapter marker should open that chapter's first words,
// even when the title appears just before the previous sentence finishes.
export function passageAt(rows,at,stamp){
 if(at<0||at>=duration)return
 const marker=markers.findLast(t=>t<=at)??0
 const row=rows.findLast(r=>Math.floor(stamp(r))<=at)
 return row&&stamp(row)>=marker?row:rows.find(r=>stamp(r)>=marker)
}

// For actual playback use fractional times, including the caption's end.
// Leave the page unhighlighted during title cards and long visual breaks.
export function activePassage(rows,at){
 const row=rows.findLast(r=>Number(r.dataset.time)<=at)
 if(row&&(!row.dataset.until||at<Number(row.dataset.until)))return row
}
