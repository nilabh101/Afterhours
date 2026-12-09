export type GameDefinition = { id:string; title:string; genre:string; description:string; mode:'reaction'|'word'|'trivia'|'memory'|'emoji'; accent:string };
export const games:GameDefinition[]=[
 {id:'reaction-rush',title:'Reaction Rush',genre:'REFLEX',description:'Wait for the signal. Tap as fast as you can.',mode:'reaction',accent:'#FF4C78'},
 {id:'daily-word',title:'Daily Word',genre:'WORDPLAY',description:'Six tries. One five-letter word.',mode:'word',accent:'#B46BFF'},
 {id:'trivia-blitz',title:'Trivia Blitz',genre:'TRIVIA',description:'Three quick questions from the culture desk.',mode:'trivia',accent:'#FFC86B'},
 {id:'memory-match',title:'Memory Match',genre:'MEMORY',description:'Find all four pairs before the clock runs out.',mode:'memory',accent:'#73E0B1'},
 {id:'emoji-decode',title:'Emoji Decode',genre:'PUZZLE',description:'Decode the movie from the emoji clue.',mode:'emoji',accent:'#B46BFF'},
];
export const trivia=[{q:'Which planet is known as the Red Planet?',a:['Mars','Venus','Jupiter'],correct:0},{q:'Which instrument has 88 keys?',a:['Violin','Piano','Harp'],correct:1},{q:'What is the largest ocean on Earth?',a:['Atlantic','Indian','Pacific'],correct:2}];
export const emojiClues=[{hint:'🦁 👑',answer:'THE LION KING'},{hint:'🧊 🚢 💔',answer:'TITANIC'},{hint:'🕷️ 👨 🏙️',answer:'SPIDER-MAN'}];
