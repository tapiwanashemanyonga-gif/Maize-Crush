const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = require("../game.js");

test("opening chapter preserves three focused tutorials before mixed objectives begin",()=>{assert.deepEqual([1,2,3].map(level=>game.objectiveForLevel(level).type),["score","crop","chain"]);assert.deepEqual([1,2,3].map(level=>game.objectiveForLevel(level).target),[650,15,6]);assert.deepEqual(Array.from({length:8},(_,i)=>game.movesForLevel(i+1)),[18,19,20,20,21,21,22,22]);assert.ok(game.goalForLevel(8)>game.goalForLevel(1));assert.ok(game.movesForLevel(8)>game.movesForLevel(1));});
test("opening collection and long-chain goals create a deliberate first difficulty step",()=>{const crop=game.objectiveForLevel(2),chain=game.objectiveForLevel(3);assert.equal(crop.type,"crop");assert.equal(crop.target,15);assert.equal(chain.type,"chain");assert.equal(chain.target,6);const level7=game.objectiveForLevel(7),level9=game.objectiveForLevel(9);assert.equal(level7.tasks.find(task=>task.type==="crop").target,15);assert.equal(level9.tasks.find(task=>task.type==="crop").target,18);assert.equal(level9.tasks.find(task=>task.type==="chain").target,6);});
test("levels 4–8 introduce two manageable objectives while teaching every base objective family",()=>{const expected={4:["cascade","harvest"],5:["special","score"],6:["harvest","chain"],7:["booster","crop"],8:["variety","cascade"]};for(const[level,types]of Object.entries(expected)){const objective=game.objectiveForLevel(Number(level));assert.equal(objective.type,"multi");assert.equal(objective.tasks.length,2);assert.deepEqual(objective.tasks.map(task=>task.type),types);assert.ok(objective.tasks.every(task=>task.target>=1&&(task.type==="score"?task.target===game.goalForLevel(Number(level)):task.target<=15)), "opening targets stay bounded at level "+level);}});
test("browser long-session soak follows the configured opening move budget",()=>{const qa=fs.readFileSync(path.join(__dirname,"browser-visual-qa.js"),"utf8");assert.match(qa,/window\.MaizeCrush\.movesForLevel\(level\)/);assert.match(qa,/querySelector\("#level-label"\)/);assert.doesNotMatch(qa,/Number\(document\.querySelector\("#moves-value"\)\.textContent\) === 20/)});
test("level progression introduces clear rectangular field shapes while keeping tutorial levels classic",()=>{assert.deepEqual([1,2,3].map(n=>game.boardShapeForLevel(n).id),["classic","classic","classic"]);assert.deepEqual([4,5,6,7,8,9].map(n=>game.boardShapeForLevel(n).id),["wide","tall","compact","classic","small-wide","small-tall"]);});
test("variable rectangular boards generate playable layouts without opening matches",()=>{for(const shape of [{rows:7,cols:8},{rows:8,cols:7},{rows:7,cols:7},{rows:6,cols:8},{rows:8,cols:6}])for(let seed=1;seed<=30;seed++){const b=game.makeSeededBoard(seed,shape);assert.equal(b.length,shape.rows);assert.ok(b.every(row=>row.length===shape.cols));assert.equal(game.validateBoard(b),true);assert.equal(game.hasLineMatches(b),false);assert.equal(game.hasAvailableChain(b),true);}});
test("refill respects the selected rectangular board dimensions",()=>{const b=Array.from({length:6},()=>Array(8).fill(0));let n=0;game.refillBoard(b,[{r:5,c:0},{r:4,c:0},{r:3,c:0}],()=>((n++%game.CROPS.length)+.1)/game.CROPS.length);assert.equal(b.length,6);assert.ok(b.every(row=>row.length===8&&row.every(crop=>crop>=0&&crop<game.CROPS.length)));});
test("round checkpoints preserve rectangular board dimensions",()=>{const board=game.makeSeededBoard(42,{rows:6,cols:8});const saved=game.normalizeRoundCheckpoint({board,level:8,score:120,moves:9});assert.equal(saved.board.length,6);assert.ok(saved.board.every(row=>row.length===8));assert.equal(game.validateBoard([[0,1,2,3],[1,2,3,4],[2,3,4,5],[3,4,5,0]]),true);assert.equal(game.validateBoard([[0,1,2],[1,2,3],[2,3,4]]),false);});

test("board is 8 by 8 and starts without horizontal or vertical triples", () => {
  let seed=123456; const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
  const board=game.makeBoard(random);
  assert.equal(board.length,8);assert.ok(board.every(row=>row.length===8));
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){assert.ok(board[r][c]>=0&&board[r][c]<game.CROPS.length);if(c>=2)assert.ok(!(board[r][c]===board[r][c-1]&&board[r][c]===board[r][c-2]));if(r>=2)assert.ok(!(board[r][c]===board[r-1][c]&&board[r][c]===board[r-2][c]))}
});
test("playable board generation always avoids starting matches and includes a valid chain",()=>{for(let seed=1;seed<=100;seed++){const board=game.makeSeededBoard(seed);assert.equal(board.length,game.SIZE);assert.ok(board.every(row=>row.length===game.SIZE));assert.equal(game.hasLineMatches(board),false,"seed "+seed+" must not start with line matches");assert.equal(game.hasAvailableChain(board),true,"seed "+seed+" must have a playable chain");}});
test("valid chain requires at least three same-crop adjacent cells",()=>{const b=Array.from({length:8},()=>Array(8).fill(0));assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:1},{r:1,c:2}]),true);assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:1}]),false)});
test("chains cannot mix crops, skip cells, revisit cells, or leave board",()=>{const b=Array.from({length:8},()=>Array(8).fill(0));b[0][1]=1;assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:1},{r:1,c:1}]),false);assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:2},{r:1,c:2}]),false);assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:1},{r:1,c:1},{r:0,c:0}]),false);assert.equal(game.isValidChain(b,[{r:0,c:0},{r:0,c:1},{r:0,c:8}]),false)});
test("diagonal neighbours are allowed but distant cells are not",()=>{assert.equal(game.isAdjacent({r:2,c:2},{r:3,c:3}),true);assert.equal(game.isAdjacent({r:2,c:2},{r:2,c:4}),false);assert.equal(game.isAdjacent({r:2,c:2},{r:2,c:2}),false)});
test("longer chains score more and levels have increasing goals",()=>{assert.equal(game.scoreForChain(2),0);assert.equal(game.scoreForChain(3),30);assert.ok(game.scoreForChain(5)>game.scoreForChain(3));assert.ok(game.goalForLevel(2)>game.goalForLevel(1));assert.equal(game.movesForLevel(1),18);assert.ok(game.goalForLevel(21)>game.goalForLevel(20))});
test("refilling removes selected cells and leaves a full board",()=>{const b=Array.from({length:8},()=>Array(8).fill(0));let n=0;const random=()=>((n++%game.CROPS.length)+.1)/game.CROPS.length;game.refillBoard(b,[{r:7,c:0},{r:6,c:0},{r:5,c:0}],random);assert.equal(b.length,8);assert.ok(b.every(row=>row.length===8));assert.ok(b.flat().every(crop=>crop>=0&&crop<game.CROPS.length))});
test("cascade detector finds horizontal and vertical matches without duplicate cells",()=>{const b=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r*3+c*2)%6));b[0][0]=b[0][1]=b[0][2]=4;b[1][5]=b[2][5]=b[3][5]=1;const found=game.findMatches(b);assert.ok(found.some(x=>x.r===0&&x.c===1));assert.ok(found.some(x=>x.r===2&&x.c===5));assert.equal(new Set(found.map(x=>x.r+","+x.c)).size,found.length)});
test("five-crop golden harvest clears every crop of the selected type",()=>{const b=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%3));for(let r=0;r<8;r++)for(let c=0;c<8;c++)if((r+c)%3===1)b[r][c]=1;const chain=[{r:0,c:0},{r:0,c:1},{r:0,c:2},{r:1,c:2},{r:2,c:2}];for(const cell of chain)b[cell.r][cell.c]=1;const cleared=game.specialClearCells(b,chain);assert.ok(cleared.length>=5);assert.ok(cleared.every(cell=>b[cell.r][cell.c]===1));assert.ok(game.specialClearCells(b,chain.slice(0,4)).length>0);assert.equal(game.specialClearCells(b,[]).length,0)});
test("seven-crop Harvest Storm clears one full row and column without duplicates",()=>{const b=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%6));const chain=[{r:2,c:0},{r:2,c:1},{r:2,c:2},{r:3,c:2},{r:4,c:2},{r:5,c:2},{r:6,c:2}];const cleared=game.specialClearCells(b,chain);assert.equal(cleared.length,15);assert.equal(new Set(cleared.map(x=>x.r+","+x.c)).size,15);assert.ok(cleared.every(x=>x.r===3||x.c===2))});

test("daily challenge is deterministic for a date and has bounded goals and moves",()=>{const a=game.dailyChallengeForDate("2026-10-25"),b=game.dailyChallengeForDate("2026-10-25"),c=game.dailyChallengeForDate("2026-10-26");assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.ok(a.goal>=700&&a.goal<=1100);assert.ok(a.moves>=18&&a.moves<=22);assert.equal(a.date,"2026-10-25")});

test("fertilizer boost targets every crop of the most common type",()=>{const board=[[0,1,0],[1,0,2],[3,0,4]];assert.deepEqual(game.fertilizerCells(board),[{r:0,c:0},{r:0,c:2},{r:1,c:1},{r:2,c:1}])});
test("fertilizer boost breaks ties consistently by first crop encountered",()=>{const board=[[2,1],[1,2]];assert.deepEqual(game.fertilizerCells(board),[{r:0,c:0},{r:1,c:1}])});
test("fertilizer boost safely handles empty boards",()=>{assert.deepEqual(game.fertilizerCells([]),[])});

test("Rain Shower returns a bounded 3 by 3 area around the most common crop",()=>{const board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r*3+c*2)%6));for(let r=0;r<8;r++)for(let c=0;c<8;c++)board[r][c]=5;board[0][0]=0;const cells=game.rainShowerCells(board);assert.equal(cells.length,9);assert.equal(new Set(cells.map(x=>x.r+","+x.c)).size,9);assert.ok(cells.every(x=>x.r>=0&&x.r<8&&x.c>=0&&x.c<8))});
test("Rain Shower safely handles an empty board",()=>{assert.deepEqual(game.rainShowerCells([]),[])});
test("hint finder returns a connected matching group of at least three",()=>{const board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%6));board[0][0]=board[0][1]=board[1][1]=0;const hint=game.findHintChain(board);assert.ok(hint.length>=3);assert.ok(hint.every(x=>board[x.r][x.c]===board[hint[0].r][hint[0].c]));assert.equal(game.hasAvailableChain(board),true)});
test("hint finder detects boards without a matching connected group",()=>{const board=Array.from({length:3},(_,r)=>Array.from({length:3},(_,c)=>(r*3+c)%6));assert.deepEqual(game.findHintChain(board),[]);assert.equal(game.hasAvailableChain(board),false)});

test("board validation and cloning are safe",()=>{const b=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r+c)%6));assert.equal(game.validateBoard(b),true);assert.equal(game.validateBoard([[0,9]]),false);const copy=game.cloneBoard(b);copy[0][0]=5;assert.notEqual(copy[0][0],b[0][0])});
test("crop summary reports totals and most common crop",()=>{const s=game.boardSummary([[0,0,1],[2,1,1]]);assert.equal(s.total,6);assert.equal(s.distinct,3);assert.equal(s.mostCommon,1);assert.equal(s.mostCommonCount,3)});
test("seeded boards are repeatable and playable",()=>{const a=game.makeSeededBoard(123),b=game.makeSeededBoard(123),c=game.makeSeededBoard(456);assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.equal(game.validateBoard(a),true);assert.equal(game.hasLineMatches(a),false);assert.equal(game.hasAvailableChain(a),true)});
test("playable board generator avoids initial line matches and dead boards",()=>{for(let seed=1;seed<=30;seed++){const b=game.makePlayableBoard(game.seededRandom(seed));assert.equal(game.hasLineMatches(b),false);assert.equal(game.hasAvailableChain(b),true)}});
test("combo and star helpers return sensible milestones",()=>{assert.equal(game.comboBonus(3,0),0);assert.equal(game.comboBonus(3,1),15);assert.equal(game.starsForScore(99,100),0);assert.equal(game.starsForScore(100,100),1);assert.equal(game.starsForScore(125,100),2);assert.equal(game.starsForScore(175,100),3)});
test("save normalization bounds endless levels and filters invalid dates",()=>{const s=game.normalizeSaveData({progress:{level:999,best:-4},stats:{gamesPlayed:3,harvests:"bad"},levelBests:{"1":20,bad:99},dailyHistory:["2026-10-26","bad"]});assert.equal(s.progress.level,999);assert.equal(s.progress.best,0);assert.equal(s.stats.gamesPlayed,3);assert.equal(s.stats.harvests,0);assert.deepEqual(s.levelBests,{"1":20});assert.deepEqual(s.dailyHistory,["2026-10-26"]);assert.equal(game.normalizeSaveData(null),null)});

test("daily completion history is unique, sorted, and rejects malformed dates",()=>{assert.deepEqual(game.recordDailyCompletion(["2026-10-25","2026-10-24","bad"],"2026-10-25"),["2026-10-24","2026-10-25"]);assert.deepEqual(game.recordDailyCompletion(["2026-10-25"],"2026-10-26"),["2026-10-25","2026-10-26"]);assert.deepEqual(game.recordDailyCompletion(["bad"],"not-a-date"),[])});
test("daily streak counts consecutive dates and tolerates a completion yesterday",()=>{assert.equal(game.dailyStreakForDates(["2026-10-24","2026-10-25","2026-10-26"],"2026-10-26"),3);assert.equal(game.dailyStreakForDates(["2026-10-24","2026-10-25"],"2026-10-26"),2);assert.equal(game.dailyStreakForDates(["2026-10-22","2026-10-24"],"2026-10-24"),1);assert.equal(game.dailyStreakForDates(["2026-10-20"],"2026-10-24"),0);assert.equal(game.dailyStreakForDates([],"2026-10-26"),0)});
test("daily streak refuses future-only completion history",()=>{assert.equal(game.dailyStreakForDates(["2026-10-27"],"2026-10-26"),0)});

test("Market Cart clears one complete row and column without duplicates",()=>{const board=Array.from({length:8},()=>Array(8).fill(0));const cells=game.marketCartCells(board);assert.equal(cells.length,15);assert.equal(new Set(cells.map(x=>x.r+","+x.c)).size,15);assert.ok(cells.every(x=>x.r===0||x.c===0));assert.ok(cells.some(x=>x.r===0&&x.c===7));assert.ok(cells.some(x=>x.r===7&&x.c===0))});
test("Market Cart handles empty and malformed boards safely",()=>{assert.deepEqual(game.marketCartCells([]),[]);assert.deepEqual(game.marketCartCells([[]]),[])});
test("Market Cart chooses the first occurrence when crop counts tie",()=>{const board=[[2,1],[1,2]];const cells=game.marketCartCells(board);assert.equal(cells.length,3);assert.ok(cells.some(x=>x.r===0&&x.c===0));assert.ok(cells.every(x=>x.r===0||x.c===0))});

test("round checkpoint normalization accepts a valid board and clamps score",()=>{const board=Array.from({length:8},()=>Array(8).fill(2));const normalized=game.normalizeRoundCheckpoint({board,level:3,score:12.8,moves:9,dailyMode:false,fertilizerUsed:true});assert.equal(normalized.level,3);assert.equal(normalized.score,12);assert.equal(normalized.moves,9);assert.equal(normalized.fertilizerUsed,true);assert.equal(normalized.board.length,8);});
test("round checkpoint rejects malformed boards and unsafe counters",()=>{const board=Array.from({length:8},()=>Array(8).fill(1));assert.equal(game.normalizeRoundCheckpoint({board:[],level:1,score:0,moves:2}),null);assert.equal(game.normalizeRoundCheckpoint({board,level:0,score:0,moves:2}),null);assert.equal(game.normalizeRoundCheckpoint({board,level:1,score:-1,moves:2}),null);assert.equal(game.normalizeRoundCheckpoint({board,level:1,score:0,moves:1.5}),null);});
test("daily round checkpoints require a valid date and challenge goals",()=>{const board=Array.from({length:8},()=>Array(8).fill(0));assert.equal(game.normalizeRoundCheckpoint({board,level:1,score:0,moves:2,dailyMode:true,dailyChallenge:{date:"bad",goal:800,moves:20}}),null);const saved=game.normalizeRoundCheckpoint({board,level:1,score:0,moves:2,dailyMode:true,dailyChallenge:{date:"2026-10-26",goal:800,moves:20}});assert.equal(saved.dailyChallenge.goal,800);assert.equal(saved.dailyMode,true);});

test("four-crop Seed Burst clears a bounded 3-by-3 area around its pivot",()=>{const board=Array.from({length:8},()=>Array(8).fill(0));const chain=[{r:2,c:2},{r:2,c:3},{r:3,c:3},{r:3,c:4}];const cells=game.specialClearCells(board,chain);assert.equal(cells.length,9);assert.equal(new Set(cells.map(x=>x.r+","+x.c)).size,9);assert.ok(cells.every(x=>x.r>=2&&x.r<=4&&x.c>=2&&x.c<=4));});
test("Seed Burst clips to board edges without invalid cells",()=>{const board=Array.from({length:8},()=>Array(8).fill(0));const cells=game.specialClearCells(board,[{r:0,c:2},{r:0,c:1},{r:0,c:0},{r:1,c:0}]);assert.ok(cells.length>0&&cells.length<9);assert.ok(cells.every(x=>x.r>=0&&x.r<8&&x.c>=0&&x.c<8));});
test("cascade continuation stops at the cap without accepting empty matches",()=>{assert.equal(game.CASCADE_LIMIT,10);assert.equal(game.shouldContinueCascade(3,0),true);assert.equal(game.shouldContinueCascade(3,9),true);assert.equal(game.shouldContinueCascade(3,10),false);assert.equal(game.shouldContinueCascade(0,0),false);assert.equal(game.shouldContinueCascade(3,-1),true);});
test("cascade bonus is predictable and capped at four depth multipliers",()=>{assert.equal(game.cascadePointsForMatches(5,1),75);assert.equal(game.cascadePointsForMatches(5,4),300);assert.equal(game.cascadePointsForMatches(5,10),300);assert.equal(game.cascadePointsForMatches(-2,3),0);});

test("level star records are normalized, bounded, and preserve the best result",()=>{assert.deepEqual(game.normalizeLevelStars({"1":2,"2":0,"101":3,bad:2,"3":2.5}),{"1":2,"101":3});assert.deepEqual(game.recordLevelStars({"1":2},1,1),{"1":2});assert.deepEqual(game.recordLevelStars({"1":2},1,3),{"1":3});assert.deepEqual(game.recordLevelStars({},4,2),{"4":2});assert.deepEqual(game.recordLevelStars({},0,3),{});});
test("total level stars counts only valid saved stars",()=>{assert.equal(game.totalLevelStars({"1":3,"2":2,"3":1,bad:3,"101":3}),9);assert.equal(game.totalLevelStars(null),0);});

test("late-game goals scale steadily then cap to keep endless score levels playable",()=>{assert.equal(game.goalForLevel(1),650);assert.equal(game.goalForLevel(20),6500);assert.equal(game.goalForLevel(21),6600);assert.equal(game.goalForLevel(35),8000);assert.equal(game.goalForLevel(36),8100);assert.equal(game.goalForLevel(45),9000);assert.equal(game.goalForLevel(100),9000);assert.equal(game.goalForLevel(game.MAX_LEVEL),9000);assert.equal(game.goalForLevel(0),650);});
test("late-game move counts rise gradually and remain capped",()=>{assert.equal(game.movesForLevel(1),18);assert.equal(game.movesForLevel(20),28);assert.equal(game.movesForLevel(21),28);assert.equal(game.movesForLevel(26),29);assert.equal(game.movesForLevel(100),38);});
test("world names progress through the eight themed worlds into Endless Harvest",()=>{assert.equal(game.worldForLevel(1),"Maize Fields");assert.equal(game.worldForLevel(4),"Maize Fields");assert.equal(game.worldForLevel(5),"Vegetable Gardens");assert.equal(game.worldForLevel(32),"Limpopo Valley");assert.equal(game.worldForLevel(33),"Endless Harvest");assert.equal(game.worldForLevel(0),"Maize Fields");});


test("save backup normalization sanitizes preferences, stars, daily completion and round checkpoint",()=>{const board=game.makeBoard(game.seededRandom(321));const data=game.normalizeSaveData({progress:{level:4,best:1200},stats:{harvests:2},levelStars:{"1":3,"2":0,"101":2},preferences:{sound:true,vibration:false,evil:"yes",contrast:true},dailyHistory:["2026-10-26","invalid"],dailyComplete:"2026-10-26",roundCheckpoint:{board,level:4,score:900,moves:12,dailyMode:false}});assert.equal(data.version,1);assert.deepEqual(data.levelStars,{"1":3,"101":2});assert.deepEqual(data.preferences,{sound:true,vibration:false,contrast:true});assert.deepEqual(data.dailyHistory,["2026-10-26"]);assert.equal(data.dailyComplete,"2026-10-26");assert.equal(data.roundCheckpoint.level,4);assert.equal(game.normalizeSaveData({preferences:[],levelBests:[]}).preferences&&Object.keys(game.normalizeSaveData({preferences:[],levelBests:[]}).preferences).length,0);assert.equal(game.normalizeSaveData("bad"),null);});


test("backup envelope requires the correct app identity and supported version",()=>{const data=game.normalizeSaveData({progress:{level:3,best:500}});assert.equal(game.normalizeBackupEnvelope({app:"Maize Crush — Zimbabwe Harvest",version:1,data}).progress.level,3);assert.equal(game.normalizeBackupEnvelope({app:"Another game",version:1,data}),null);assert.equal(game.normalizeBackupEnvelope({app:"Maize Crush — Zimbabwe Harvest",version:2,data}),null);assert.equal(game.normalizeBackupEnvelope(data),null);assert.equal(game.normalizeBackupEnvelope({app:"Maize Crush — Zimbabwe Harvest",version:1,data:"bad"}),null);});

test("level missions rotate predictably through four optional objectives",()=>{assert.equal(game.missionForLevel(1).type,"chain");assert.equal(game.missionForLevel(2).type,"cascade");assert.equal(game.missionForLevel(3).type,"special");assert.equal(game.missionForLevel(4).type,"harvest");assert.equal(game.missionForLevel(5).id,game.missionForLevel(1).id);});
test("mission progress advances only for its objective and rewards completion once",()=>{let s=game.normalizeMissionState(null,1);let r=game.advanceMission(s,1,"chain",4);assert.equal(r.state.progress,4);assert.equal(r.completedNow,false);r=game.advanceMission(r.state,1,"chain",5);assert.equal(r.state.complete,true);assert.equal(r.completedNow,true);r=game.advanceMission(r.state,1,"chain",8);assert.equal(r.completedNow,false);assert.equal(r.state.progress,5);});
test("cascade, special and harvest missions track their own event types",()=>{assert.equal(game.advanceMission(null,2,"cascade",1).state.complete,true);assert.equal(game.advanceMission(null,3,"special",1).state.complete,true);const partial=game.advanceMission(null,4,"harvest",3);assert.equal(partial.state.progress,3);assert.equal(game.advanceMission(partial.state,4,"harvest",1).completedNow,true);assert.equal(game.advanceMission({level:4,id:"wrong",progress:3,complete:false},4,"harvest",1).state.progress,1);});
test("mission state rejects stale levels and clamps imported progress",()=>{assert.deepEqual(game.normalizeMissionState({level:9,id:"long-chain",progress:5,complete:true},1),{level:1,id:"long-chain",progress:0,complete:false});assert.deepEqual(game.normalizeMissionState({level:1,id:"long-chain",progress:99,complete:false},1),{level:1,id:"long-chain",progress:5,complete:true});});

test("farm journal normalizes crop counts and rejects malformed values",()=>{assert.deepEqual(game.normalizeCropJournal({maize:12,tomato:-2,groundnut:1.9,banana:"bad",unknown:99}),{maize:12,tomato:0,groundnut:1,banana:0,orange:0,sweetpotato:0});assert.equal(game.totalJournalCrops({maize:3,tomato:4}),7);});
test("farm journal counts the crop at each cleared board cell",()=>{const board=Array.from({length:8},()=>Array(8).fill(0));board[0][0]=1;board[0][1]=2;const next=game.recordCropJournal({maize:4},board,[{r:0,c:0},{r:0,c:1},{r:0,c:0},{r:-1,c:0},{r:99,c:0}]);assert.equal(next.maize,4);assert.equal(next.tomato,1);assert.equal(next.groundnut,1);assert.equal(game.totalJournalCrops(next),6);});


test("endless progression keeps generating goals, moves and world names beyond the first 100 levels",()=>{assert.equal(game.MAX_LEVEL,Number.MAX_SAFE_INTEGER);for(const level of [101,500,10000,1000000,game.MAX_LEVEL]){assert.ok(game.goalForLevel(level)>0);assert.ok(game.goalForLevel(level)<=9000);assert.ok(game.movesForLevel(level)>=32&&game.movesForLevel(level)<=38);assert.equal(typeof game.worldForLevel(level),"string")}assert.ok(game.goalForLevel(30)>game.goalForLevel(20));assert.equal(game.goalForLevel(10000),9000);});
test("level stars can be recorded beyond the original 100-level map",()=>{assert.deepEqual(game.recordLevelStars({},101,2),{"101":2});assert.deepEqual(game.recordLevelStars({},1000000,3),{"1000000":3});assert.deepEqual(game.recordLevelStars({},game.MAX_LEVEL,2),{[String(game.MAX_LEVEL)]:2});assert.deepEqual(game.normalizeLevelStars({"101":2,"1000000":3,"1000001":1,[String(game.MAX_LEVEL)]:2,"9007199254740992":3,"bad":2}),{"101":2,"1000000":3,"1000001":1,[String(game.MAX_LEVEL)]:2});});
test("save backups preserve endless progression levels without dropping old level records",()=>{const data=game.normalizeSaveData({progress:{level:101,best:5000},levelBests:{"101":5000,"1000000":9000,"1000001":2,[String(game.MAX_LEVEL)]:10,"9007199254740992":11},levelStars:{"101":2,"1000000":3}});assert.equal(data.progress.level,101);assert.deepEqual(data.levelBests,{"101":5000,"1000000":9000,"1000001":2,[String(game.MAX_LEVEL)]:10});assert.deepEqual(data.levelStars,{"101":2,"1000000":3});});
test("round checkpoints accept high but bounded endless level numbers",()=>{const board=game.makeSeededBoard(808);assert.equal(game.normalizeRoundCheckpoint({board,level:101,score:0,moves:12}).level,101);assert.equal(game.normalizeRoundCheckpoint({board,level:game.MAX_LEVEL,score:0,moves:12}).level,game.MAX_LEVEL);assert.equal(game.normalizeRoundCheckpoint({board,level:game.MAX_LEVEL+1,score:0,moves:12}),null);});


test("opening progression teaches all eight objective families while introducing mixed goals from level 4",()=>{const types=Array.from({length:8},(_,i)=>game.objectiveForLevel(i+1)).flatMap(objective=>objective.type==="multi"?objective.tasks.map(task=>task.type):[objective.type]);for(const type of ["score","crop","chain","cascade","special","harvest","booster","variety"])assert.ok(types.includes(type),"missing opening objective family "+type);for(let level=1;level<=600;level++){const objective=game.objectiveForLevel(level);assert.ok(objective.id);assert.ok(objective.title);assert.ok(objective.description);assert.ok(Number.isInteger(objective.target)&&objective.target>0);if(objective.type==="multi")for(const task of objective.tasks)assert.ok(task.id&&task.title&&task.target>0);}});
test("objective progress completes only the current level objective and normalizes stale state",()=>{let s=game.normalizeObjectiveState(null,2);assert.equal(s.id,"crop-maize");let r=game.advanceObjective(s,2,"crop:maize",5);assert.equal(r.state.progress,5);assert.equal(r.completedNow,false);r=game.advanceObjective(r.state,2,"crop:maize",10);assert.equal(r.state.complete,true);assert.equal(r.completedNow,true);assert.equal(game.advanceObjective(r.state,2,"crop:maize",10).completedNow,false);assert.deepEqual(game.normalizeObjectiveState({level:2,id:"wrong",progress:8,complete:true},2),{level:2,id:"crop-maize",progress:0,complete:false});});
test("single and mixed objectives advance only from their matching gameplay events",()=>{let r=game.advanceObjective(null,1,"score",300);assert.equal(r.state.progress,300);r=game.advanceObjective(r.state,1,"score",700);assert.equal(r.state.complete,true);r=game.advanceObjective(null,3,"chain",4);assert.equal(r.state.complete,false);r=game.advanceObjective(r.state,3,"chain",6);assert.equal(r.state.complete,true);r=game.advanceObjective(null,4,"cascade",1);assert.equal(r.state.tasks.find(task=>task.id==="task-cascade").complete,true);assert.equal(r.state.complete,false);r=game.advanceObjective(r.state,4,"harvest",6);assert.equal(r.state.complete,true);r=game.advanceObjective(null,5,"special",2);assert.equal(r.state.complete,false);r=game.advanceObjective(r.state,5,"score",game.goalForLevel(5));assert.equal(r.state.complete,true);r=game.advanceObjective(null,6,"harvest",6);assert.equal(r.state.complete,false);r=game.advanceObjective(r.state,6,"chain",6);assert.equal(r.state.complete,true);r=game.advanceObjective(null,7,"booster",1);assert.equal(r.state.complete,false);r=game.advanceObjective(r.state,7,"crop:maize",15);assert.equal(r.state.complete,true);});
test("round checkpoints preserve primary objective progress and safely normalize missing old fields",()=>{const board=game.makeSeededBoard(123);const state=game.normalizeObjectiveState({level:2,id:"crop-maize",progress:7,complete:false},2);const saved=game.normalizeRoundCheckpoint({board,level:2,score:100,moves:10,objectiveState:state});assert.equal(saved.objectiveState.progress,7);const older=game.normalizeRoundCheckpoint({board,level:2,score:100,moves:10});assert.deepEqual(older.objectiveState,{level:2,id:"crop-maize",progress:0,complete:false});});


test("level completion rating always awards a first star for an objective win",()=>{assert.equal(Math.max(1,game.starsForScore(0,game.goalForLevel(2))),1);assert.equal(game.starsForScore(game.goalForLevel(1),game.goalForLevel(1)),1);assert.equal(game.starsForScore(game.goalForLevel(1)*2,game.goalForLevel(1)),3);});


test("world chapters keep named Zimbabwe-themed regions and endless chapters distinct",()=>{assert.equal(game.worldChapterForLevel(1),"Maize Fields");assert.equal(game.worldChapterForLevel(32),"Limpopo Valley");assert.equal(game.worldChapterForLevel(33),"Endless Harvest 1");assert.equal(game.worldChapterForLevel(36),"Endless Harvest 1");assert.equal(game.worldChapterForLevel(37),"Endless Harvest 2");assert.equal(game.worldChapterForLevel(1000000),"Endless Harvest "+(Math.floor((1000000-33)/4)+1));});


test("next level is available only after a completed non-daily primary objective",()=>{assert.equal(game.canAdvanceLevel(false,false,true),false);assert.equal(game.canAdvanceLevel(true,false,false),false);assert.equal(game.canAdvanceLevel(true,true,true),false);assert.equal(game.canAdvanceLevel(true,false,true),true);});


test("endless objective targets scale by objective type and remain bounded",()=>{const opening=Array.from({length:8},(_,i)=>game.objectiveForLevel(i+1)).flatMap(objective=>objective.type==="multi"?objective.tasks:[objective]);for(const type of ["score","crop","chain","cascade","special","harvest"]){const early=opening.find(task=>task.type===type),laterObjectives=Array.from({length:7},(_,i)=>game.objectiveForLevel(7001+i)),later=laterObjectives.flatMap(objective=>objective.type==="multi"?objective.tasks:[objective]).find(task=>task.type===type);assert.ok(later&&later.target>early.target,type+" should scale with progression")}const earlyVariety=game.objectiveForLevel(8).tasks.find(task=>task.type==="variety");assert.equal(earlyVariety.target,4,"the opening chapter introduces crop variety as part of a mixed objective");for(const level of [100,1000,100000,1000000,game.MAX_LEVEL]){const objective=game.objectiveForLevel(level);assert.ok(objective.target>0);if(objective.type==="multi"){assert.ok(objective.target<=3);for(const task of objective.tasks)assert.ok(task.target>0&&task.target<=({score:9000,crop:36,chain:10,cascade:4,special:6,harvest:18,booster:1,variety:6,delivery:3})[task.type])}else assert.ok(objective.target<=({score:9000,crop:36,chain:10,cascade:4,special:6,harvest:18,booster:1,variety:6,delivery:3})[objective.type]);}assert.equal(game.objectiveForLevel(7).tasks.find(task=>task.type==="booster").target,1);const endlessBooster=Array.from({length:7},(_,i)=>game.objectiveForLevel(7001+i)).flatMap(objective=>objective.type==="multi"?objective.tasks:[objective]).find(task=>task.type==="booster");assert.equal(endlessBooster.target,1)});


test("saved mission completion is derived from validated progress, not a stale flag",()=>{const forged={level:1,id:game.missionForLevel(1).id,progress:0,complete:true};const normalized=game.normalizeMissionState(forged,1);assert.equal(normalized.progress,0);assert.equal(normalized.complete,false);const target=game.missionForLevel(1).target;assert.equal(game.normalizeMissionState({...forged,progress:target,complete:false},1).complete,true)});
test("saved level objective completion is derived from validated progress, not a stale flag",()=>{const objective=game.objectiveForLevel(1);const forged={level:1,id:objective.id,progress:0,complete:true};const normalized=game.normalizeObjectiveState(forged,1);assert.equal(normalized.progress,0);assert.equal(normalized.complete,false);assert.equal(game.normalizeObjectiveState({...forged,progress:objective.target,complete:false},1).complete,true)});


test("every crop has its own vivid tile palette and the immersive board uses available screen width",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.equal(css,androidCss,"browser and Android crop-board styling must stay identical");assert.ok(source.includes('tile.className="crop-tile crop-"+crop.id'),"tiles should not replay a board-wide arrival animation");assert.ok(!source.includes("tile-arrive"));for(const crop of game.CROPS){assert.ok(css.includes(".crop-tile.crop-"+crop.id+":not(.selected)"),"missing crop palette: "+crop.id)}assert.ok(css.includes(".focus-play .game-board{width:min(100%,94vw);max-width:1000px"),"immersive board should scale from available width");assert.ok(css.includes(".focus-play .game-board{width:100%;max-width:none;gap:2px;padding:3px}"),"small-screen board should remain full-width")});


test("Zimbabwe chapter palettes cycle safely through endless levels and daily challenge",()=>{const expected=["maize-fields","vegetable-gardens","groundnut-grove","mbare-market","highveld-harvest","great-zimbabwe","eastern-highlands","limpopo-valley"];expected.forEach((theme,i)=>{assert.equal(game.worldThemeForLevel(i*4+1),theme);assert.equal(game.worldThemeForLevel(i*4+4),theme)});assert.equal(game.worldThemeForLevel(33),"maize-fields");assert.equal(game.worldThemeForLevel(1000000),expected[Math.floor((1000000-1)/4)%8]);assert.equal(game.worldThemeForLevel(game.MAX_LEVEL),"limpopo-valley");});

test("browser and Android chapter theme styles stay identical and accessible",()=>{const root=path.join(__dirname,".."),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8"),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),androidSource=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8");assert.equal(css,androidCss);assert.equal(source,androidSource);for(const theme of ["maize-fields","vegetable-gardens","groundnut-grove","mbare-market","highveld-harvest","great-zimbabwe","eastern-highlands","limpopo-valley","daily-challenge"])assert.ok(css.includes('body[data-world-theme="'+theme+'"]'),"missing chapter theme "+theme);assert.match(css,/@media\(prefers-reduced-motion:reduce\).*world-theme/);});


test("level map previews mixed objectives with an accurate basket icon and single objectives with their crop or goal icon",()=>{assert.deepEqual([1,2,3,4,5,6,7,8].map(level=>game.objectiveIconForLevel(level)),["🎯","🌽","🔗","🧺","🧺","🧺","🧺","🧺"]);assert.equal(game.objectiveIconForLevel(10),"🧺");assert.equal(game.objectiveForLevel(10).type,"multi");for(let level=1;level<=10000;level++){const objective=game.objectiveForLevel(level),icon=game.objectiveIconForLevel(level);assert.ok(["🎯","🌽","🍅","🥜","🍌","🍊","🍠","🔗","🌊","✨","🧺","🛒"].includes(icon),"unknown objective icon at level "+level);if(objective.type==="crop")assert.equal(icon,game.CROPS.find(crop=>crop.id===objective.cropId).emoji)}const source=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");assert.match(source,/Objective: "\+objective\.title\+"\. "\+objective\.description/);assert.match(source,/button\.title=objective\.title/)});

test("browser and Android level-map objective preview assets stay identical",()=>{const root=path.join(__dirname,"..");assert.equal(fs.readFileSync(path.join(root,"game.js"),"utf8"),fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"));assert.equal(fs.readFileSync(path.join(root,"styles.css"),"utf8"),fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8"));const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");assert.ok(css.includes(".map-level-objective"));assert.ok(css.includes(".map-level-number"))});


test("short landscape screens enter focus mode and use a side-by-side crop board layout",()=>{const source=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8"),css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(__dirname,"..","android/app/src/main/assets/styles.css"),"utf8"),androidSource=fs.readFileSync(path.join(__dirname,"..","android/app/src/main/assets/game.js"),"utf8");assert.ok(source.includes('window.matchMedia("(max-width: 900px), (max-height: 560px)")'));assert.ok(css.includes("@media(orientation:landscape) and (max-height:560px)"));assert.ok(css.includes("grid-template-columns:minmax(0, min(47vw,calc(100dvh - 86px)))"));assert.ok(css.includes("@media(orientation:landscape) and (max-height:400px)"));assert.equal(css,androidCss);assert.equal(source,androidSource)});


test("each farm booster reports success to the booster-strategy primary objective",()=>{const source=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");for(const name of ["useFertilizer","useRainShower","useMarketCart"]){const start=source.indexOf("function "+name+"(");assert.ok(start>=0,"missing booster handler "+name);const end=source.indexOf("\nfunction ",start+10);const handler=source.slice(start,end<0?source.length:end);assert.match(handler,/recordObjectiveEvent\("booster",1\)/,name+" must advance booster objective progress");assert.ok(handler.indexOf("recordObjectiveEvent(\"booster\",1)")>handler.indexOf("function "+name+"("),name+" should record a successful booster use");}});

test("first-run tutorial explains the connect mechanic, booster objective, and appears only until marked seen",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),androidHtml=fs.readFileSync(path.join(root,"android/app/src/main/assets/index.html"),"utf8");assert.doesNotMatch(source,/if\(!readPreference\("maize-crush-tutorial-seen",false\)\)window\.setTimeout\(showTutorial,500\)/,"tutorial must not interrupt the first playable screen");assert.match(source,/function showTutorial\(\)\{const d=\$\("tutorial-dialog"\);if\(d&&d\.showModal\)d\.showModal\(\);writePreference\("maize-crush-tutorial-seen",true\)\}/);assert.match(html,/Connect crops; do not swap them\./);assert.match(html,/using a farm booster strategically/);assert.match(html,/marked crop bombs appear on selected fields/);assert.match(html,/countdown reaches zero to defuse it/);const styles=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidStyles=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.match(source,/bomb-countdown-urgent.*bomb\.countdown<=2/);assert.match(styles,/bomb-tile\.bomb-urgent/);assert.match(styles,/bomb-countdown-marker\.bomb-countdown-urgent/);assert.equal(source,fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"));assert.equal(styles,androidStyles);assert.equal(html,androidHtml,"browser and Android tutorial copy must stay identical")});

test("default crop field scales up on tablets and desktop while staying responsive on phones",()=>{const root=path.join(__dirname,".."),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.equal(css,androidCss,"browser and Android board layout must stay identical");assert.ok(css.includes("@media(min-width:760px){.game-panel{max-width:1040px}.game-board{width:min(100%,92vw,900px);max-width:900px}"),"large-screen game panel and crop board should use more available space");assert.ok(css.includes("@media(max-width:759px){.game-board{width:min(100%,92vw,900px);max-width:900px}"),"phone board must remain fluid");assert.match(css,/@media\(prefers-reduced-motion:reduce\)/)});


test("crop board supports arrow-key focus navigation without changing the connect mechanic",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),androidSource=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"),androidHtml=fs.readFileSync(path.join(root,"android/app/src/main/assets/index.html"),"utf8");assert.ok(source.includes('boardEl.addEventListener("keydown",e=>{')&&source.includes('if(e.key==="Enter"||e.key===" ")'),"keyboard activation and navigation handler missing");for(const key of ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"])assert.ok(source.includes(key),"missing "+key+" keyboard navigation");assert.match(source,/const directions=\{ArrowUp:\[-1,0\],ArrowDown:\[1,0\],ArrowLeft:\[0,-1\],ArrowRight:\[0,1\]\}/);assert.match(source,/next\.focus\(\)/);assert.match(html,/Keyboard: use arrow keys to move between crops \(empty spaces are skipped\), then Enter to connect/);assert.equal(source,androidSource,"browser and Android game controls must match");assert.equal(html,androidHtml,"browser and Android instructions must match")});


test("keyboard activation can extend a connect path while pointer drags remain isolated",()=>{
  const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8");
  const start=source.indexOf('boardEl.addEventListener("click"');
  const end=source.indexOf('boardEl.addEventListener("keydown"',start);
  assert.ok(start>=0&&end>start,"keyboard activation handler must remain distinct from arrow navigation");
  const handler=source.slice(start,end);
  assert.match(handler,/if\(e\.detail!==0\|\|activePointerId!==null\|\|busy\|\|completed\)return/);
  assert.doesNotMatch(handler,/if\(e\.detail!==0\|\|pointerDown\|\|busy\|\|completed\)return/);
  assert.equal(source,android,"browser and Android keyboard path behavior must match");
});

test("browser visual QA exercises keyboard navigation and Enter-based diagonal crop connections",()=>{
  const qa=fs.readFileSync(path.join(__dirname,"browser-visual-qa.js"),"utf8");
  assert.match(qa,/async function focusCellWithArrowKeys/);
  assert.match(qa,/async function verifyKeyboardConnect/);
  assert.match(qa,/page\.keyboard\.press\("Enter"\)/);
  assert.match(qa,/page\.keyboard\.press\(key\)/);
  assert.match(qa,/keyboardMismatchRejected: true/);
  assert.match(qa,/keyboardDiagonalConnection: true/);
  assert.match(qa,/verifyKeyboardConnect\(page, profile\)/);
});

test("immersive crop field uses nearly the full available phone and tablet width without overriding short-landscape layout",()=>{const root=path.join(__dirname,".."),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.equal(css,androidCss,"browser and Android board styles must remain identical");assert.match(css,/@media\(min-width:760px\) and \(min-height:561px\)/);assert.match(css,/@media\(max-width:759px\) and \(min-height:561px\)/);assert.ok(css.includes("width:min(100%,96vw,1080px)"),"tablet board should grow to 96vw");assert.ok(css.includes("width:min(100%,96vw)"),"phone board should use 96vw");assert.ok(css.includes("width:min(100%,98vw,calc(100dvh - 250px))"),"immersive tablet board should respect available height");assert.ok(css.includes("width:min(100%,98vw,calc(100dvh - 245px))"),"immersive phone board should respect available height");assert.ok(css.includes("@media(orientation:landscape) and (max-height:560px)"),"short landscape layout must remain independently defined");assert.match(css,/@media\(prefers-reduced-motion:reduce\)/)});


test("mixed market basket objective counts distinct crop types once and survives checkpoint restore",()=>{const objective=game.objectiveForLevel(8),variety=objective.tasks.find(task=>task.type==="variety");assert.equal(objective.type,"multi");assert.equal(variety.target,4);let state=game.normalizeObjectiveState(null,8);assert.deepEqual(state.seenCrops,[]);let result=game.advanceObjective(state,8,"crop:maize",1);state=result.state;assert.equal(state.tasks.find(task=>task.id===variety.id).progress,1);assert.equal(result.completedNow,false);result=game.advanceObjective(state,8,"crop:maize",1);state=result.state;assert.equal(state.tasks.find(task=>task.id===variety.id).progress,1,"repeated crop types must not count twice");for(const id of ["tomato","groundnut","banana"]){result=game.advanceObjective(state,8,"crop:"+id,1);state=result.state}assert.equal(state.tasks.find(task=>task.id===variety.id).progress,4);assert.equal(state.tasks.find(task=>task.id===variety.id).complete,true);assert.equal(state.complete,false,"the cascade task must also be completed");assert.equal(game.advanceObjective(state,8,"crop:orange",1).state.tasks.find(task=>task.id===variety.id).progress,4);const board=game.makeSeededBoard(88),saved=game.normalizeRoundCheckpoint({board,level:8,score:250,moves:12,objectiveState:state});assert.deepEqual(saved.objectiveState.seenCrops,["maize","tomato","groundnut","banana"]);assert.equal(saved.objectiveState.tasks.find(task=>task.id===variety.id).complete,true)});
test("mixed crop objective ignores invalid crop events and normalizes duplicate or unknown saved crop ids",()=>{const objective=game.objectiveForLevel(8),variety=objective.tasks.find(task=>task.type==="variety"),state=game.normalizeObjectiveState({level:8,id:objective.id,progress:99,seenCrops:["maize","maize","unknown",7,"orange"],tasks:[]},8);assert.deepEqual(state.seenCrops,["maize","orange"]);assert.equal(state.tasks.find(task=>task.id===variety.id).progress,2);assert.equal(game.advanceObjective(state,8,"crop:unknown",1).state.tasks.find(task=>task.id===variety.id).progress,2);assert.equal(game.advanceObjective(state,8,"booster",1).state.tasks.find(task=>task.id===variety.id).progress,2)});


test("endless level map presents four large journey nodes in a winding path and highlights the current level",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidSource=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.ok(source.includes('button.className="map-level road-stop"+(n===level?" current-level":"")'));assert.ok(css.includes("grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(68px,auto))"));assert.ok(source.includes("const LEVELS_PER_PAGE=4;"),"map should show one four-level chapter at a time");assert.ok(source.includes("(levelMapPage+1)*LEVELS_PER_PAGE+1>level"),"later chapter navigation must remain locked until reached");assert.ok(css.includes("#level-map.level-map[open]")&&css.includes("overflow:hidden"),"level map must fit without vertical scrolling");assert.ok(css.includes("grid-template-rows:repeat(2,minmax(0,1fr))"),"four chapter stops must fit a bounded two-row map");for(const placement of ["nth-child(1){grid-column:1;grid-row:1}","nth-child(2){grid-column:2;grid-row:1}","nth-child(3){grid-column:2;grid-row:2}","nth-child(4){grid-column:1;grid-row:2}"])assert.ok(css.includes(placement),"missing winding route placement "+placement);assert.ok(css.includes(".map-world-levels .map-level.current-level"));assert.ok(css.includes(".map-world-levels .map-level{min-height:64px;font-size:12px;border-radius:16px}"),"mobile map stops must remain large enough to tap");assert.ok(css.includes("repeating-linear-gradient(180deg"),"journey route should connect world levels");assert.equal(source,androidSource);assert.equal(css,androidCss)});


test("Android release workflows verify built APK package, label, version and SDK metadata",()=>{const root=path.join(__dirname,".."),gradle=fs.readFileSync(path.join(root,"android/app/build.gradle"),"utf8");assert.ok(gradle.includes("applicationId 'com.maizecrush.zimbabweharvest'"));assert.ok(gradle.includes("versionCode 1"));assert.ok(gradle.includes("versionName '1.0.0'"));const candidate=fs.readFileSync(path.join(root,".github/workflows/android-release-candidate.yml"),"utf8"),signed=fs.readFileSync(path.join(root,".github/workflows/android-signed-release.yml"),"utf8");for(const check of ["dump badging","com.maizecrush.zimbabweharvest","versionCode='1' versionName='1.0.0'","sdkVersion:'24'","targetSdkVersion:'36'","application-label:'Maize Crush'"])assert.ok(candidate.includes(check),"candidate APK metadata verification missing "+check);for(const check of ["manifest application-id","manifest version-code","manifest version-name","manifest min-sdk","manifest target-sdk","resources value","com.maizecrush.zimbabweharvest","1.0.0","24","36","Maize Crush"])assert.ok(signed.includes(check),"signed APK metadata verification missing "+check)});


test("Android release candidate enables KVM before launching the signed game APK on an Android emulator",()=>{const workflow=fs.readFileSync(path.join(__dirname,"..",".github/workflows/android-release-candidate.yml"),"utf8");assert.match(workflow,/reactivecircus\/android-emulator-runner@v2/);assert.match(workflow,/api-level: 35/);assert.match(workflow,/target: google_apis/);assert.ok(workflow.includes('KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"'),"KVM device permissions must be enabled on Linux runners");assert.ok(workflow.includes("sudo udevadm trigger --name-match=kvm"),"KVM udev rules must be applied before emulator launch");assert.ok(workflow.indexOf("Enable KVM group perms")<workflow.indexOf("Launch signed release APK on Android emulator"),"KVM must be enabled before starting the emulator");assert.match(workflow,/adb install -r android\/app\/build\/outputs\/apk\/release\/app-release\.apk/);assert.match(workflow,/am start -W -n com\.maizecrush\.zimbabweharvest\/\.MainActivity/);assert.match(workflow,/pidof com\.maizecrush\.zimbabweharvest/);assert.match(workflow,/FATAL EXCEPTION/);assert.match(workflow,/if adb logcat .*; then echo .*; exit 1; fi/,"emulator crash check must be a single shell line");assert.ok(workflow.includes("FATAL EXCEPTION.*com\\.maizecrush\\.zimbabweharvest"),"crash filter must target the app package");assert.ok(workflow.indexOf("Launch signed release APK on Android emulator")>workflow.indexOf("Smoke-test signing with a temporary CI key"),"emulator must test the temporarily signed release APK")});


test("Android WebView drag sampling resolves tile coordinates and includes the pointer-up endpoint", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");
  assert.ok(source.includes("function locateTileAtPoint(x,y)"));
  assert.ok(source.includes("pendingPointerEvent={pointerId:e.pointerId,x:e.clientX,y:e.clientY}"), "pointer moves must retain the latest coordinates for frame-coalesced sampling");
  assert.ok(source.includes("window.requestAnimationFrame(()=>{pointerMoveFrame=0;const point=pendingPointerEvent;pendingPointerEvent=null;"), "drag sampling must be coalesced to one animation frame");
  assert.ok(source.includes("extendPath(locateTileAtPoint(point.x,point.y))"), "the sampled pointer position must resolve to a crop tile");
  assert.ok(source.includes('boardEl.addEventListener("pointerup",e=>{if(activePointerId!==e.pointerId)return;if(pointerMoveFrame){'), "pointer-up must flush and cancel any queued drag sample");
  assert.ok(source.includes("pendingPointerEvent=null;extendPath(locateTileAtPoint(e.clientX,e.clientY));activePointerId=null;releasePath()"), "pointer-up must include its final coordinates before releasing the path");
});

test("undo persists the restored stable round checkpoint", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");
  const start = source.indexOf("function undoMove()");
  const end = source.indexOf("function applySettings", start);
  assert.ok(start >= 0 && end > start, "undoMove must remain a distinct function");
  const undo = source.slice(start, end);
  assert.ok(
    undo.includes('busy=false;renderBoard();updateStats();saveRoundCheckpoint();announce("Last move undone'),
    "the restored board, score, moves and objective state must be checkpointed before undo completes"
  );
});

test("backup storage transaction applies all values and removes absent optional records",()=>{
  const values=new Map([["progress","old-progress"],["stats","old-stats"],["round","old-round"]]);
  const storage={getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
  const result=game.applyStorageTransaction(storage,[{key:"progress",value:"new-progress"},{key:"stats",value:"new-stats"},{key:"round",value:null}]);
  assert.deepEqual(result,{ok:true,rollbackComplete:true});
  assert.equal(values.get("progress"),"new-progress");
  assert.equal(values.get("stats"),"new-stats");
  assert.equal(values.has("round"),false);
});

test("backup storage transaction rolls back earlier writes after a quota-style failure",()=>{
  const values=new Map([["progress","old-progress"],["stats","old-stats"],["round","old-round"]]);
  let failOnce=true;
  const storage={getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>{if(key==="stats"&&value==="new-stats"&&failOnce){failOnce=false;throw new Error("quota exceeded")}values.set(key,String(value))},removeItem:key=>values.delete(key)};
  const result=game.applyStorageTransaction(storage,[{key:"progress",value:"new-progress"},{key:"stats",value:"new-stats"},{key:"round",value:null}]);
  assert.deepEqual(result,{ok:false,rollbackComplete:true});
  assert.deepEqual(Object.fromEntries(values),{progress:"old-progress",stats:"old-stats",round:"old-round"});
});

test("backup storage transaction reports when rollback itself cannot restore an earlier key",()=>{
  const values=new Map([["progress","old-progress"],["stats","old-stats"]]);
  let progressWasChanged=false;
  const storage={getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>{if(key==="progress"&&value==="new-progress"){progressWasChanged=true;values.set(key,String(value));return}if(key==="stats"&&value==="new-stats")throw new Error("quota exceeded");if(key==="progress"&&value==="old-progress"&&progressWasChanged)throw new Error("storage unavailable during rollback");values.set(key,String(value))},removeItem:key=>values.delete(key)};
  const result=game.applyStorageTransaction(storage,[{key:"progress",value:"new-progress"},{key:"stats",value:"new-stats"}]);
  assert.deepEqual(result,{ok:false,rollbackComplete:false});
  assert.equal(values.get("progress"),"new-progress");
  assert.equal(values.get("stats"),"old-stats");
});

test("backup storage transaction rejects duplicate keys before writing anything",()=>{
  const values=new Map([["progress","old-progress"]]);
  let writes=0;
  const storage={getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>{writes++;values.set(key,String(value))},removeItem:key=>{writes++;values.delete(key)}};
  const result=game.applyStorageTransaction(storage,[{key:"progress",value:"first"},{key:"progress",value:"second"}]);
  assert.deepEqual(result,{ok:false,rollbackComplete:true});
  assert.equal(writes,0);
  assert.equal(values.get("progress"),"old-progress");
});

test("backup import routes every save-key update through the rollback-safe transaction",()=>{
  const source=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");
  const start=source.indexOf("function importSaveBackup(file)");
  const end=source.indexOf("function showTutorial",start);
  assert.ok(start>=0&&end>start,"backup import must remain a distinct function");
  const importer=source.slice(start,end);
  assert.ok(importer.includes("G.applyStorageTransaction(localStorage,entries)"));
  assert.ok(!importer.includes("localStorage.setItem(BACKUP_KEYS"),"backup import must not write save keys one by one");
});

test("board gesture hit-testing and path rendering avoid full-grid DOM scans", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");
  const hitTestStart = source.indexOf("function locateTileAtPoint(");
  const boardRenderStart = source.indexOf("function renderBoard(", hitTestStart);
  assert.ok(hitTestStart >= 0 && boardRenderStart > hitTestStart);
  const hitTest = source.slice(hitTestStart, boardRenderStart);
  assert.ok(hitTest.includes("document.elementFromPoint(x,y)"));
  assert.ok(!hitTest.includes("querySelectorAll"));

  const pathRenderStart = source.indexOf("function renderPath(");
  const beginPathStart = source.indexOf("function beginPath(", pathRenderStart);
  assert.ok(pathRenderStart >= 0 && beginPathStart > pathRenderStart);
  const pathRenderer = source.slice(pathRenderStart, beginPathStart);
  assert.ok(pathRenderer.includes("tileElements.get(key)"));
  assert.ok(!pathRenderer.includes("querySelectorAll"));
  assert.ok(!pathRenderer.includes("boardEl.querySelector("));
  assert.ok(source.includes("nextTiles.set(key,tile)")&&source.includes("tileElements.set(key,tile)"));
});

test("pointer handlers use one hit-test result without a redundant fallback", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");
  const pointerStart = source.indexOf('boardEl.addEventListener("pointermove"');
  const pointerEnd = source.indexOf('boardEl.addEventListener("pointercancel"', pointerStart);
  assert.ok(pointerStart >= 0 && pointerEnd > pointerStart);
  const handlers = source.slice(pointerStart, pointerEnd);
  assert.ok(handlers.includes("extendPath(locateTileAtPoint(e.clientX,e.clientY))"));
  assert.ok(!handlers.includes("||locateTile(document.elementFromPoint"));
});


test("viewport-fit gameplay keeps the full active game inside the device screen",()=>{
  const root=path.join(__dirname,".."),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8"),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),androidSource=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),androidHtml=fs.readFileSync(path.join(root,"android/app/src/main/assets/index.html"),"utf8");
  assert.equal(css,androidCss,"browser and Android viewport layouts must match");
  assert.equal(source,androidSource,"browser and Android gameplay controls must match");
  assert.equal(html,androidHtml,"browser and Android game markup must match");
  assert.match(source,/setFocusPlay\(true\)/,"screen-fitted play should be the default");
  assert.doesNotMatch(source,/toolsToggleButton\.addEventListener\("click"/,"the confusing More overlay must be removed");
  assert.doesNotMatch(html,/id="tools-toggle-button"/);
  assert.match(html,/id="game-tools"/);
  assert.match(css,/body\.focus-play \.meta-actions\{display:grid!important/);
  assert.match(css,/body\.focus-play \.app-shell\{[^}]*height:100dvh/);
  assert.match(css,/body\.focus-play\{height:100%;min-height:0;overflow:hidden/);
  assert.match(css,/grid-template-rows:auto auto auto auto minmax\(0,1fr\) auto auto/);
  assert.ok(css.includes("body.focus-play .score-extra,body.focus-play .mission-card,body.focus-play .progress-track,body.focus-play .board-help{display:none!important}"));
  assert.match(css,/body\.focus-play \.game-board\{[^}]*aspect-ratio:1/);
  assert.ok(css.includes("body.focus-play.tools-open .meta-actions{"));
  assert.ok(css.includes("display:grid!important;position:fixed;"));
  assert.match(css,/@media\(max-height:560px\) and \(orientation:landscape\)/);
});


test("portrait tablets use the full-width square field and primary actions stay in one row",()=>{const root=path.join(__dirname,".."),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),qa=fs.readFileSync(path.join(__dirname,"browser-visual-qa.js"),"utf8");assert.equal(css,fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8"));assert.equal(html,fs.readFileSync(path.join(root,"android/app/src/main/assets/index.html"),"utf8"));const tools=html.slice(html.indexOf('id="game-tools"'),html.indexOf("</div></section>",html.indexOf('id="game-tools"')));const actions=html.slice(html.indexOf('class="action-row"'),html.indexOf('class="meta-actions"'));assert.match(tools,/id="focus-play-button"/);assert.match(tools,/id="shuffle-button"/);assert.match(actions,/id="rain-button"/);assert.match(actions,/id="fertilizer-button"/);assert.doesNotMatch(html,/id="tools-toggle-button"/);assert.match(css,/@media\(min-width:700px\) and \(min-height:650px\) and \(orientation:portrait\)/);assert.match(css,/grid-template-rows:repeat\(8,minmax\(0,1fr\)\)/);assert.match(css,/width:min\(100%,92vw,calc\(100dvh - 360px\)\)/);assert.match(qa,/short-landscape/);assert.match(qa,/tablet-portrait/);assert.doesNotMatch(qa,/scrollIntoViewIfNeeded/)});

test("levels after the opening tutorial introduce simultaneous mixed harvest goals",()=>{const objective=game.objectiveForLevel(9);assert.equal(objective.type,"multi");assert.equal(objective.tasks.length,2);assert.deepEqual(objective.tasks.map(task=>task.type),["crop","chain"]);assert.equal(objective.target,2);let state=game.normalizeObjectiveState(null,9);const crop=objective.tasks.find(task=>task.type==="crop"),chain=objective.tasks.find(task=>task.type==="chain");let result=game.advanceObjective(state,9,"crop:"+crop.cropId,crop.target);state=result.state;assert.equal(state.progress,1);assert.equal(state.complete,false);result=game.advanceObjective(state,9,"chain",chain.target);assert.equal(result.state.progress,2);assert.equal(result.state.complete,true);assert.equal(result.completedNow,true);const restored=game.normalizeObjectiveState(result.state,9);assert.equal(restored.complete,true);assert.equal(restored.tasks.length,2)});

test("mixed objectives independently track score, cascades and crop collection",()=>{const objective=game.objectiveForLevel(10);assert.equal(objective.type,"multi");const score=objective.tasks.find(task=>task.type==="score"),cascade=objective.tasks.find(task=>task.type==="cascade");let state=game.normalizeObjectiveState(null,10);state=game.advanceObjective(state,10,"score",score.target-1).state;assert.equal(state.progress,0);state=game.advanceObjective(state,10,"score",score.target).state;assert.equal(state.progress,1);state=game.advanceObjective(state,10,"cascade",cascade.target).state;assert.equal(state.progress,2);assert.equal(state.complete,true)});

test("later milestone levels introduce three simultaneous goals with safe checkpoint recovery",()=>{const objective=game.objectiveForLevel(25);assert.equal(objective.type,"multi");assert.equal(objective.tasks.length,3);assert.equal(new Set(objective.tasks.map(task=>task.type)).size,3);const state=game.normalizeObjectiveState(null,25);const board=game.makeSeededBoard(2525);const restored=game.normalizeRoundCheckpoint({board,level:25,score:0,moves:12,objectiveState:state});assert.equal(restored.objectiveState.tasks.length,3);assert.equal(restored.objectiveState.progress,0);assert.equal(restored.objectiveState.complete,false)});

test("browser and Android objective engines stay byte-identical and multi-goal HUD exposes each task counter",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8");assert.equal(source,android);assert.match(source,/objective\.type===\"multi\"\?objective\.tasks\.map/);assert.match(source,/objective\.tasks\.some\(task=>task\.type===\"score\"\)/);assert.match(source,/const cropTasks=objective\.type===\"multi\"\?objective\.tasks\.filter\(task=>task\.type===\"crop\"\)/)});
test("delivery objectives place three deterministic marked plots on the board",()=>{const objective=game.objectiveForLevel(11),plots=game.deliveryPlotsForLevel(11);assert.equal(objective.type,"multi");assert.ok(objective.tasks.some(task=>task.type==="delivery"));assert.equal(plots.length,3);assert.equal(new Set(plots.map(plot=>plot.r+","+plot.c)).size,3);assert.ok(plots.every(plot=>plot.r>=0&&plot.r<game.SIZE&&plot.c>=0&&plot.c<game.SIZE));assert.deepEqual(plots,game.deliveryPlotsForLevel(11));assert.notDeepEqual(plots,game.deliveryPlotsForLevel(12))});

test("delivery route requires stops in order and rejects out-of-order checkpoint data",()=>{let state=game.normalizeObjectiveState(null,11);let result=game.advanceObjective(state,11,"delivery:1",1);state=result.state;assert.deepEqual(state.deliveryCollected,[],"stop 2 cannot be delivered before stop 1");assert.equal(state.tasks.find(item=>item.id==="task-delivery").progress,0);state=game.advanceObjective(state,11,"delivery:0",1).state;state=game.advanceObjective(state,11,"delivery:2",1).state;assert.deepEqual(state.deliveryCollected,[0],"stop 3 cannot skip stop 2");state=game.advanceObjective(state,11,"delivery:1",1).state;state=game.advanceObjective(state,11,"delivery:2",1).state;assert.deepEqual(state.deliveryCollected,[0,1,2]);assert.equal(state.tasks.find(item=>item.id==="task-delivery").complete,true);const restored=game.normalizeObjectiveState({...state,deliveryCollected:[2,0,1]},11);assert.deepEqual(restored.deliveryCollected,[],"checkpoint recovery accepts only a contiguous ordered route");});

test("delivery plots count once each and persist through objective checkpoint recovery",()=>{const objective=game.objectiveForLevel(11),task=objective.tasks.find(item=>item.type==="delivery"),board=game.makeSeededBoard(1111);let state=game.normalizeObjectiveState(null,11);assert.deepEqual(state.deliveryCollected,[]);let result=game.advanceObjective(state,11,"delivery:0",1);state=result.state;assert.equal(state.tasks.find(item=>item.id===task.id).progress,1);assert.deepEqual(state.deliveryCollected,[0]);result=game.advanceObjective(state,11,"delivery:0",1);state=result.state;assert.equal(state.tasks.find(item=>item.id===task.id).progress,1,"a collected plot cannot be counted twice");state=game.advanceObjective(state,11,"delivery:1",1).state;state=game.advanceObjective(state,11,"delivery:2",1).state;assert.equal(state.tasks.find(item=>item.id===task.id).progress,3);assert.equal(state.tasks.find(item=>item.id===task.id).complete,true);assert.equal(state.complete,false,"the separate harvest objective must still be completed");const restored=game.normalizeRoundCheckpoint({board,level:11,score:320,moves:7,objectiveState:state});assert.deepEqual(restored.objectiveState.deliveryCollected,[0,1,2]);assert.equal(restored.objectiveState.tasks.find(item=>item.id===task.id).complete,true);assert.equal(restored.objectiveState.complete,false)});

test("delivery objective state rejects invalid or forged collected plot indexes",()=>{const objective=game.objectiveForLevel(11),state=game.normalizeObjectiveState({level:11,id:objective.id,deliveryCollected:[0,0,1,99,-1,"2"],tasks:objective.tasks.map(task=>({id:task.id,progress:99}))},11);assert.deepEqual(state.deliveryCollected,[0]);const delivery=state.tasks.find(item=>item.id===objective.tasks.find(task=>task.type==="delivery").id);assert.equal(delivery.progress,1);assert.equal(delivery.complete,false)});

test("browser and Android delivery plot gameplay remains byte-identical and the overlay does not alter board dimensions",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"),css=fs.readFileSync(path.join(root,"styles.css"),"utf8"),androidCss=fs.readFileSync(path.join(root,"android/app/src/main/assets/styles.css"),"utf8");assert.equal(source,android);assert.equal(css,androidCss);assert.match(source,/delivery-crate-marker/);assert.match(source,/deliveryCollected/);assert.match(css,/\.delivery-crate-marker\{position:absolute/);assert.match(css,/\.crop-tile\.delivery-plot\{outline/)});

test("board heading clearly announces the current level field size for players and assistive technology",()=>{const root=path.join(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),source=fs.readFileSync(path.join(root,"game.js"),"utf8");assert.match(html,/id="board-shape-label" class="board-shape-label"/);assert.match(source,/shapeLabel\.textContent=shape\.label\+" · "\+shape\.rows\+"×"\+shape\.cols/);assert.match(source,/boardEl\.setAttribute\("aria-label",shape\.label\+" "\+shape\.rows\+" by "\+shape\.cols\+" crop board"\)/)});

test("irregular fields retain stepped and terraced silhouettes while level 14 uses a continuous full field",()=>{for(const level of [10,11,12,13,15]){const shape=game.boardShapeForLevel(level);assert.ok(["stepped","terraced"].includes(shape.id)||shape.id==="split");assert.equal(shape.mask.length,shape.rows);assert.ok(shape.mask.every(row=>row.length===shape.cols));const board=game.makeSeededBoard(level*991,shape);assert.equal(game.validateBoard(board),true);assert.ok(board.flat().includes(null));assert.equal(game.hasLineMatches(board),false);assert.equal(game.hasAvailableChain(board),true);for(let r=0;r<shape.rows;r++)for(let c=0;c<shape.cols;c++)assert.equal(board[r][c]===null,shape.mask[r][c]!=="#");}const full=game.boardShapeForLevel(14);assert.equal(full.id,"split");assert.equal(full.label,"Full field");assert.ok(full.mask.every(row=>/^#+$/.test(row)));const board=game.makeSeededBoard(14*991,full);assert.ok(board.flat().every(crop=>crop!==null));assert.equal(game.validateBoard(board),true);});
test("inactive cells cannot be selected or used to bridge a chain",()=>{const board=[[0,null,0],[1,1,1],[2,2,2]];assert.equal(game.isPlayableCell(board,0,1),false);assert.equal(game.isValidChain(board,[{r:0,c:0},{r:0,c:2},{r:1,c:2}]),false);assert.equal(game.isValidChain(board,[{r:1,c:0},{r:1,c:1},{r:1,c:2}]),true);});
test("matches stop at inactive cells and never include holes",()=>{const board=[[1,1,null,1,1,1],[0,null,0,0,0,0],[2,2,2,2,2,2]];const found=game.findMatches(board);assert.ok(found.every(cell=>board[cell.r][cell.c]!==null));assert.ok(!found.some(cell=>cell.r===0&&cell.c<2));assert.ok(found.some(cell=>cell.r===0&&cell.c===3));assert.ok(found.some(cell=>cell.r===1&&cell.c===2));});
test("irregular gravity refills each playable vertical segment without crossing holes",()=>{const board=[[0,null,1,2],[2,null,3,4],[null,null,null,null],[4,null,5,0]];game.refillBoard(board,[{r:0,c:0},{r:3,c:2}],()=>0.2);assert.equal(board[0][1],null);assert.equal(board[1][1],null);assert.equal(board[2][0],null);assert.equal(board[2][2],null);assert.ok(board[0][0]>=0&&board[0][0]<game.CROPS.length);assert.ok(board[3][2]>=0&&board[3][2]<game.CROPS.length);assert.equal(game.validateBoard(board),true);});
test("irregular boosters and hints only return active cells",()=>{const board=[[0,null,0,1],[1,1,1,1],[2,null,2,2],[3,3,3,3]];for(const cells of [game.specialClearCells(board,[{r:1,c:0},{r:1,c:1},{r:1,c:2},{r:1,c:3}]),game.fertilizerCells(board),game.rainShowerCells(board),game.marketCartCells(board),game.findHintChain(board)])assert.ok(cells.every(cell=>game.isPlayableCell(board,cell.r,cell.c)));});
test("irregular checkpoints preserve inactive cells and reject invalid values",()=>{const board=game.makeSeededBoard(710,game.boardShapeForLevel(10));const saved=game.normalizeRoundCheckpoint({board,level:10,score:100,moves:8});assert.ok(saved);assert.deepEqual(saved.board,board);const broken=board.map(row=>row.slice());const hole=broken.flatMap((row,r)=>row.map((v,c)=>v===null?{r,c}:null).filter(Boolean))[0];broken[hole.r][hole.c]=99;assert.equal(game.normalizeRoundCheckpoint({board:broken,level:10,score:100,moves:8}),null);});


test("keyboard navigation skips inactive cells without wrapping or allowing a path to bridge holes",{timeout:1500},()=>{
  const board=[[0,null,0,null,0],[null,1,null,2,null],[0,1,2,0,1]];
  assert.deepEqual(game.nextPlayableCell(board,{r:0,c:0},{r:0,c:1}),{r:0,c:2},"right skips the inactive cell");
  assert.deepEqual(game.nextPlayableCell(board,{r:0,c:2},{r:0,c:1}),{r:0,c:4},"right skips a longer gap");
  assert.deepEqual(game.nextPlayableCell(board,{r:0,c:0},{r:1,c:0}),{r:2,c:0},"down skips an inactive row cell");
  assert.deepEqual(game.nextPlayableCell(board,{r:2,c:0},{r:-1,c:0}),{r:0,c:0},"up skips an inactive row cell");
  assert.deepEqual(game.nextPlayableCell(board,{r:0,c:4},{r:0,c:-1}),{r:0,c:2},"left skips inactive cells");
  assert.equal(game.nextPlayableCell(board,{r:0,c:0},{r:0,c:-1}),null,"left navigation stops at the first column");
  assert.equal(game.nextPlayableCell(board,{r:0,c:4},{r:0,c:1}),null,"right navigation stops at the last column");
  assert.equal(game.nextPlayableCell(board,{r:0,c:0},{r:-1,c:0}),null,"up navigation stops at the first row");
  assert.equal(game.nextPlayableCell([[0,1,2],[0]],{r:0,c:2},{r:1,c:0}),null,"vertical navigation respects a shorter row");
  assert.equal(game.nextPlayableCell(board,{r:0,c:1},{r:0,c:1}),null,"an inactive cell cannot be a navigation origin");
  assert.equal(game.nextPlayableCell(board,{r:0,c:0},{r:1,c:1}),null,"arrow navigation accepts cardinal directions only");
  assert.equal(game.isValidChain(board,[{r:0,c:0},{r:0,c:2},{r:0,c:4}]),false,"skipping a hole for focus must not allow a crop connection to bridge it");
  const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),androidHtml=fs.readFileSync(path.join(root,"android/app/src/main/assets/index.html"),"utf8");
  assert.match(source,/G\.nextPlayableCell\(board,cell,\{r:delta\[0\],c:delta\[1\]\}\)/);
  assert.match(html,/aria-describedby="board-help"/);
  assert.match(html,/id="board-help"/);
  assert.match(html,/empty spaces are skipped/);
  assert.equal(source,android,"browser and Android keyboard navigation must match");
  assert.equal(html,androidHtml,"browser and Android board instructions must match");
});


test("game controls use icon-only labels, stay on the main field and keep secondary tools in settings",()=>{const root=path.join(__dirname,".."),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),gameSource=fs.readFileSync(path.join(root,"game.js"),"utf8");assert.doesNotMatch(html,/id="tools-toggle-button"/);assert.match(html,/id="sound-toggle"[^>]*title="Sound effects"/);assert.match(html,/id="hint-button"[^>]*aria-label="Show a hint"/);assert.match(html,/id="game-tools"[^>]*aria-label="Game shortcuts"/);assert.match(html,/id="settings-tools|class="settings-tools"/);assert.doesNotMatch(gameSource,/toolsToggleButton/);assert.doesNotMatch(gameSource,/\["rain-button","fertilizer-button","market-cart-button"\]/);});


test("cart shortcut opens the Farm Shop and no longer activates a field booster",()=>{const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8"),source=fs.readFileSync(path.join(__dirname,"../game.js"),"utf8");assert.match(html,/id="market-cart-button"[^>]*aria-label="Open Farm Shop"[^>]*title="Farm Shop"/);assert.match(html,/id="farm-shop-dialog"/);assert.match(html,/data-shop-item="rain"/);assert.match(html,/data-shop-item="fertilizer"/);assert.match(html,/data-shop-item="market"/);assert.match(source,/function showFarmShop\(\)/);assert.match(source,/function buyShopItem\(item\)/);assert.match(source,/maize-crush-coins/);assert.match(source,/harvestCoins\+=Math\.max\(1,cells\.length\*2\)/);assert.doesNotMatch(source,/market-cart-button[^\n]*useMarketCart/);});


test("timed crop bombs appear on selected endless levels and can be defused before their countdown expires",()=>{const {bombLayoutForLevel,advanceBombs,boardShapeForLevel}=game;assert.deepEqual(bombLayoutForLevel(8,boardShapeForLevel(8)),[]);const bombs=bombLayoutForLevel(9,boardShapeForLevel(9));assert.equal(bombs.length,1);assert.equal(bombs[0].countdown,4);const tick=advanceBombs(bombs,[]);assert.equal(tick.bombs[0].countdown,3);assert.equal(tick.expired,false);const defused=advanceBombs(tick.bombs,[{r:tick.bombs[0].r,c:tick.bombs[0].c}]);assert.equal(defused.bombs.length,0);assert.equal(defused.defused.length,1);assert.equal(defused.expired,false);const expired=advanceBombs([{id:"x",r:0,c:0,countdown:1}],[]);assert.equal(expired.expired,true);assert.equal(bombLayoutForLevel(33,boardShapeForLevel(33)).length,2);});


test("bomb placement marks a crop inside a reachable matching chain and round checkpoints safely restore bomb state",()=>{const shape=game.boardShapeForLevel(9),board=game.makeSeededBoard(991,shape),placed=game.placeBombsOnBoard(game.bombLayoutForLevel(9,shape),board);assert.equal(placed.length,1);const bomb=placed[0],chain=game.findHintChain(board);assert.ok(chain.some(cell=>cell.r===bomb.r&&cell.c===bomb.c));assert.ok(game.isPlayableCell(board,bomb.r,bomb.c));const saved=game.normalizeRoundCheckpoint({board,level:9,score:200,moves:7,bombs:placed,bombFailed:false});assert.deepEqual(saved.bombs,placed);assert.equal(saved.bombFailed,false);const invalid=game.normalizeRoundCheckpoint({board,level:9,score:200,moves:7,bombs:[{id:"bad",r:99,c:99,countdown:4}]});assert.deepEqual(invalid.bombs,[]);const expired=game.normalizeRoundCheckpoint({board,level:9,score:200,moves:7,bombs:placed.map(b=>({...b,countdown:0}))});assert.deepEqual(expired.bombs,[])});

test("bomb state is included in undo snapshots, stable checkpoints and Android mirror",()=>{const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8");assert.match(source,/bombs:normalizeBombs\(input\.bombs,input\.board,level\)/);assert.match(source,/bombs,bombFailed\}\)\)/);assert.match(source,/bombs:bombs\.map\(bomb=>\(\{\.\.\.bomb\}\)\),bombFailed/);assert.match(source,/bombs=G\.normalizeBombs\(s\.bombs,board,level\)/);assert.equal(source,android)});

test("harvest cascade persistence and objective HUD work are deferred until the turn settles",()=>{
  const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"game.js"),"utf8"),android=fs.readFileSync(path.join(root,"android/app/src/main/assets/game.js"),"utf8");
  assert.equal(source,android,"browser and Android gameplay runtime must stay byte-identical");
  const update=source.slice(source.indexOf("function updateStats()"),source.indexOf("function clearCells("));
  const clear=source.slice(source.indexOf("function clearCells("),source.indexOf("function advanceBombTurn("));
  const mission=source.slice(source.indexOf("function recordMissionEvent("),source.indexOf("function recordObjectiveEvent("));
  assert.doesNotMatch(update,/offsetWidth/,"objective animation must not force synchronous layout");
  assert.match(update,/requestAnimationFrame\(\(\)=>\{if\(card\.isConnected\)/,"objective animation restart must be deferred to a frame");
  assert.doesNotMatch(clear,/saveStats\(|saveCropJournal\(|saveProgress\(|saveLevelBest\(|updateStats\(/,"cascade iterations must not persist stats or refresh the HUD");
  assert.match(source,/function persistHarvestTurn\(\)\{saveCropJournal\(\);saveStats\(\);saveProgress\(\);saveLevelBest\(\)\}/);
  assert.match(clear,/evaluateState\(\);persistHarvestTurn\(\)/,"persistence must run once after the cascade sequence");
  assert.doesNotMatch(mission,/saveStats\(|saveProgress\(|saveLevelBest\(/,"mission bonus scoring must defer persistence to turn completion");
});

test("hint finder returns a genuinely continuous, non-repeating path through a branching crop group",()=>{
 const board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r*2+c*3)%6));
 for(const cell of [{r:1,c:1},{r:0,c:0},{r:0,c:2},{r:2,c:0},{r:2,c:2}])board[cell.r][cell.c]=0;
 const hint=game.findHintChain(board);
 assert.ok(game.isValidChain(board,hint),"every consecutive hinted crop must be adjacent and unique");
 assert.ok(hint.length>=3);
 assert.equal(game.hasAvailableChain(board),true);
});
test("playability detection agrees with the actual valid hint path on masked and rectangular fields",()=>{
 for(const level of [4,5,6,7,8,9,10,11,12,13,14,15]){
  const board=game.makeSeededBoard(level*7919,game.boardShapeForLevel(level)),hint=game.findHintChain(board);
  assert.equal(game.hasAvailableChain(board),game.isValidChain(board,hint,game.MIN_CHAIN));
  assert.ok(game.isValidChain(board,hint,game.MIN_CHAIN),"level "+level+" must expose a followable connection");
  assert.equal(game.hasLineMatches(board),false);
 }
});
test("playable-board fallback always returns a real connection for irregular and rectangular masks",()=>{
 const shapes=[game.boardShapeForLevel(10),game.boardShapeForLevel(11),game.boardShapeForLevel(12),{rows:7,cols:8},{rows:8,cols:6}];
 for(const shape of shapes){
  let seed=123;const random=()=>{seed=(seed*1103515245+12345)>>>0;return seed/4294967296};
  const board=game.makePlayableBoard(random,shape),hint=game.findHintChain(board);
  assert.ok(game.isValidChain(board,hint,game.MIN_CHAIN));
  assert.equal(game.hasAvailableChain(board),true);
  assert.equal(game.hasLineMatches(board),false);
 }
});
