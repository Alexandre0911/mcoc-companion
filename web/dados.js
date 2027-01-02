// Dados do jogo. Campeões, etiquetas e história: Marvel Contest of Champions Wiki (CC-BY-SA).
// Tiers: Seatin, dezembro de 2026. Relíquias: Kabam e Krain & Mirtle. Counters: fóruns oficiais, MCOC Guide Blog e MCOCHUB.
// nome|classe|estrelas|ascendível|imunidades|habilidades|etiquetas
const RAW = `Abomination|E|23456|0|p|p|
Abomination (Immortal)|E|234567|1||hp|K
Absorbing Man|Y|234567|0|||
Adam Warlock|C|234567|1|sicf|ur|
Agatha Harkness|Y|234567|1||d|
Agent Venom|S|23456|0||bi|Y
Air-Walker|C|23456|0||a|
America Chavez|Y|234567|1|||
Angela|C|234567|0||a|
Annihilus|C|23456|0|ifcdluk|ao|
Ant-Man|E|234567|0|psz|dph|
Ant-Man (Future)|T|234567|0||d|
Anti-Venom|E|234567|0|ip||Y
Anti-Venomoid (Cosmic)|C|2|0|ip|a|Y
Anti-Venomoid (Mutant)|M|2|0|ip||Y
Anti-Venomoid (Mystic)|Y|2|0|ip|ipkc|Y
Anti-Venomoid (Science)|E|2|0|ip||Y
Anti-Venomoid (Skill)|S|2|0|ip||Y
Anti-Venomoid (Tech)|T|2|0|ip||Y
Apocalypse|M|234567|1|tbi|bpq|
Arcade|T|234567|1|is|kib|
Archangel|M|234567|0||bp|
Arnim Zola|T|234567|1|bp||R
Attuma|S|234567|1|is|ytb|
Baron Zemo|S|234567|1||by|
Bastion|T|234567|0||r|R
Beast|M|234567|0|||I
Beta Ray Bill|C|234567|0|sd|k|
Bishop|M|234567|1|t|rui|
Black Bolt|C|23456|0|p|a|IH
Black Cat|S|234567|0||by|
Black Panther|S|1234567|0|t|b|I
Black Panther (Civil War)|S|234567|1||b|
Black Tarantula|S|234567|1|p|r|
Black Widow|S|23456|0|||
Black Widow (Claire Voyant)|Y|234567|0|bpi|drn|
Black Widow (Deadly Origin)|S|234567|0||k|
Blade|S|234567|1||wb|
Blade (Stellar-Forged)|Y|67|1||nwd|
Blue Marvel|E|234567|1|bl|r|
Bullseye|S|234567|1||bt|
Cable|M|234567|1||riqt|
Captain America|E|123456|0|||
Captain America (Infinity War)|E|234567|1||b|K
Captain America (Sam Wilson)|T|234567|1||d|
Captain America (WWII)|E|23456|0||b|
Captain Britain|M|234567|0|t||
Captain Marvel|C|234567|1|p|a|A
Captain Marvel (Classic)|C|23456|0|p||A
Carina|C|7|1||wua|
Carnage|C|234567|0|b|b|Y
Cassandra Nova|M|234567|0||r|
Cassie Lang|E|234567|0|zpsl|dp|
Chee'ilth|S|234567|0||ybr|
Civil Warrior|T|234567|0|ng|h|
Colossus|M|1234567|1|bicfa||
Colossus (Age of Apocalypse)|M|234567|1||o|
Corvus Glaive|C|234567|1|cbsf|a|
Cosmic Ghost Rider|C|23456|0|bi|uia|
Count Nefaria|E|234567|0|lb|wi|
Crossbones|S|234567|0||i|K
Cull Obsidian|C|234567|0||a|
Cyclops (Blue Team)|M|234567|0||tu|
Cyclops (New Xavier School)|M|23456|0||a|
Dani Moonstar|M|234567|1||fsu|
Daredevil (Classic)|S|23456|0|||
Daredevil (Hell's Kitchen)|S|234567|0||b|
Dark Phoenix|C|67|0|id|ow|
Darkhawk|T|23456|0|pb|k|R
Dazzler|M|234567|1|n|fu|A
Deadpool|M|1234567|1||rb|C
Deadpool (X-Force)|M|234567|0|||C
Diablo|Y|234567|0|ta|pr|K
Doctor Bong|S|234567|1|n|y|
Doctor Doom|Y|234567|1|as|kgund|
Doctor Doom (Doomsday)|E|234567|1|sp|pg|
Doctor Doom (Stellar-Forged)|C|67|1||awu|
Doctor Octopus|T|23456|0||dh|S
Doctor Strange|Y|234567|1||n|I
Doctor Voodoo|Y|234567|0||pd|K
Domino|M|234567|1|||
Doombot (Cosmic)|C|2|0|sd||R
Doombot (Mutant)|M|2|0|b|ru|R
Doombot (Mystic)|Y|2|0|aci|n|R
Doombot (Science)|E|2|0|np|s|R
Doombot (Skill)|S|2|0||b|R
Doombot (Tech)|T|2|0|bp|hdk|R
Dormammu|Y|23456|0|pb|dn|
Dracula|Y|234567|0|h|ns|
Dragon Man|Y|234567|1|bp|u|R
Drax|C|23456|0||b|
Dust|M|234567|1|bps||
Ebony Maw|Y|234567|1||dfn|
Electro|E|23456|0||k|S
Elektra|S|23456|0|b|ba|
Elsa Bloodstone|S|234567|1|||
Emma Frost|M|234567|1|tbpisfc|dq|
Enchantress|Y|234567|0|k|donq|
Falcon|S|234567|0||bit|K
Falcon (Joaquín Torres)|E|234567|0||rs|
Franken-Castle|S|234567|0|pt|oi|
Galan|C|234567|1|endukt|i|
Gambit|M|234567|0||q|
Gamora|C|1234567|0||bat|
Gentle|M|234567|1|bt|o|
Ghost|T|234567|1|||
Ghost Rider|Y|234567|1|bi|gd|
Ghost Rider (Robbie Reyes)|Y|234567|1||wg|
Gladiator|C|234567|0|du|uow|
Goldpool|M|234567|0||rb|C
Gorr|C|234567|1|h|r|
Green Goblin|T|23456|0||dpi|S
Green Goblin (Stellar-Forged)|E|67|1||i|S
Groot|C|23456|0|b|yrb|
Guardian|T|234567|0|||C
Guillotine|Y|23456|0||b|K
Guillotine (Deathless)|Y|67|0|||
Guillotine 2099|T|234567|1|bp||RK
Gwenom|C|234567|1||wa|VY
Gwenpool|S|234567|0|b|bid|
Havok|M|234567|0|i||
Hawkeye|S|1234567|0||sbd|K
Heimdall|C|234567|0|e|wtou|
Hela|C|23456|0||a|
Henchpool (Cosmic)|C|2|0|a|ar|
Henchpool (Mutant)|M|2|0||ru|
Henchpool (Mystic)|Y|2|0||nr|
Henchpool (Science)|E|2|0|p|p|
Henchpool (Skill)|S|2|0||byr|
Henchpool (Tech)|T|2|0||ad|
Hercules|C|234567|1|t|tu|
High Evolutionary|E|234567|1|zqx||
Hit-Monkey|S|234567|1|||
Hobgoblin (Phil Urich)|T|234567|1||ih|
Howard the Duck|T|234567|1|b|ah|K
Hulk|E|1234567|0|p||I
Hulk (Immortal)|E|234567|0|p||K
Hulk (Ragnarok)|E|23456|0|p|hd|
Hulkbuster|T|234567|0||ad|
Hulkling|C|234567|0|psdlut|ru|
Human Torch|E|234567|0|icf|i|
Human Torch (Victorious)|E|67|1|i|i|
Hyperion|C|234567|1|p|iaw|N
Iceman|M|234567|1|ibpcf|c|
Ikaris|C|23456|0|is|iu|
Imperiosa|C|67|1|bd|w|
Invisible Woman|E|234567|0|||
Invisible Woman (Victorious)|E|67|1|||
Iron Fist|Y|23456|0||a|
Iron Fist (Immortal)|Y|3456|0||a|N
Iron Man|T|1234567|1|cfi|a|
Iron Man (Infamous)|T|234567|1|sit|kd|
Iron Man (Infinity War)|T|234567|1|bci|kia|
Iron Patriot|T|23456|0||a|S
Ironheart|T|234567|0|ricf|i|
Isophyne|Y|34567|1|bcf|w|
Jabari Panther|S|234567|1|t|yb|
Jack O'Lantern|T|234567|0|ri|ip|
Jean Grey|M|234567|0|r||
Jessica Jones|E|234567|1||o|
Joe Fixit|E|234567|0|p|h|L
Jubilee|M|23456|0||ksiq|
Juggernaut|Y|1234567|0|rt|ou|
Kang the Conqueror|T|234567|0||dh|L
Karnak|S|234567|0||t|H
Karolina Dean|C|234567|0|kcf|wui|
Kate Bishop|S|23456|0||ct|
Killmonger|S|234567|0||tbo|
Kindred|Y|234567|1|piht|d|
King Groot|C|23456|0|bdu|apr|L
King Groot (Deathless)|C|67|0|bdu|air|L
Kingpin|S|234567|0||oyu|
Kitty Pryde|M|234567|0|it|i|
Knull|C|234567|1||atb|Y
Korg|S|234567|1|bs|o|
Kraven|S|234567|0||b|S
Kushala|Y|234567|0|bi|i|
Lady Deathstrike|T|234567|1|hax|h|
Lizard|E|234567|1|phz|r|S
Loki|Y|23456|0|||L
Longshot|Y|234567|0||ie|K
Luke Cage|E|234567|0|b||
Lumatrix|S|67|1|bxt|u|
M'Baku|S|234567|1|f|boty|
M.O.D.O.K.|E|234567|0||ib|
Madelyne Pryor|Y|234567|1|bx||
Maestro (Cosmic)|C|67|1|psi||L
Magik|Y|234567|1||nd|
Magneto|M|23456|0||ba|I
Magneto (House of X)|M|234567|1|b|ab|
Man-Thing|Y|234567|1|ab|pan|
Mangog|Y|234567|0|absicf|oug|
Mantis|S|234567|1||y|
Masacre|S|234567|0|i|i|
Medusa|C|234567|1|p|ab|HA
Mephisto|Y|234567|1|fcp|i|
Mister Fantastic|E|234567|1||g|I
Mister Fantastic (Victorious)|E|67|1||k|
Mister Negative|E|234567|1|nge|h|
Mister Sinister|M|234567|0|r|qd|
Misty Knight|S|234567|0||uac|
Mojo|Y|234567|1||n|
Mole Man|S|234567|0|s|tbo|K
Moon Knight|S|23456|0||b|
Moondragon|S|234567|1|r|y|
Morbius|E|234567|0||bhr|
Mordo|Y|234567|0|||
Morningstar|Y|23456|0|b|bwn|K
Mr. Knight|S|234567|1|||
Ms. Marvel|C|23456|0|p||A
Ms. Marvel (Kamala Khan)|C|23456|0|p||HA
Mysterio|T|234567|1|p|phd|S
Namor|M|234567|0||r|I
Nebula|T|23456|0|bps|kd|R
Negasonic Teenage Warhead|M|234567|0||i|
Nick Fury|S|234567|0||bu|
Nico Minoru|Y|234567|0|zpx|p|A
Night Thrasher|S|234567|0|i|i|
Nightcrawler|M|234567|0||b|
Nimrod|T|234567|0|bp|dk|R
Northstar|M|234567|0||o|C
Nova|C|234567|1||u|
Odin|C|234567|0||t|
Okoye|S|234567|0||kb|
Old Man Logan|M|23456|0||rab|C
Omega Red|M|234567|0|p||
Omega Sentinel|T|234567|1|nge|ih|R
Onslaught|M|234567|0|||
Patriot|S|234567|1|||
Peni Parker|T|234567|1|pi|dwi|V
Phoenix|C|234567|0|idukh|iawr|
Photon|E|234567|0|blq||
Phyla-Vell|C|234567|1||w|
Pixie|M|234567|1|||
Platinumpool|M|567|0||rb|C
Professor X|M|234567|0|r|f|
Prowler|T|234567|0|bi|fd|
Proxima Midnight|C|23456|0||th|
Psycho-Man|T|23456|0||kdh|
Psylocke|M|23456|0||d|
Punisher|S|234567|0||b|
Punisher 2099|T|234567|0||hra|
Purgatory|Y|234567|1|i|i|
Quake|E|23456|0||q|H
Quicksilver|E|234567|0|||
Red Goblin|C|234567|0|iu|t|Y
Red Guardian|E|234567|0|z|s|
Red Hulk|E|234567|0||ri|
Red Skull|T|234567|0|neg|dhk|
Rhino|E|234567|1|t|o|S
Rintrah|Y|234567|1|t|qor|
Rocket Raccoon|T|234567|0||ab|
Rogue|M|23456|0||d|A
Ronan|C|23456|0|p|a|
Ronin|S|234567|0|b|b|
Ruby Thursday|T|234567|1|||
Sabretooth|M|234567|0|cf|br|C
Sandman|E|234567|1|bps|h|S
Sasquatch|Y|234567|1|fat|gr|C
Sauron|M|234567|0|lp|ubr|
Scarlet Witch|Y|234567|1||nw|A
Scarlet Witch (Classic)|Y|1234567|0||n|A
Scorpion|E|234567|0|sx|h|S
Scream|C|234567|1||ba|Y
Sentinel|T|234567|1|pbacf|hai|R
Sentinelbot (Cosmic)|C|2|0|bp|au|R
Sentinelbot (Mutant)|M|2|0|bp|bru|R
Sentinelbot (Mystic)|Y|2|0|bp|nu|R
Sentinelbot (Science)|E|2|0|bp|u|R
Sentinelbot (Skill)|S|2|0|bp|iyu|R
Sentinelbot (Tech)|T|2|0|bp|du|R
Sentry|E|234567|0|nei||
Sersi|C|234567|1||ui|
Shang-Chi|S|234567|0||syu|K
Shathra|Y|234567|0|p|dnur|
Shatterstar|M|234567|1||b|
She-Hulk|E|234567|0|p|sh|AK
She-Hulk (Deathless)|E|67|0|p||
Shocker|T|234567|1|s|u|S
Shuri|T|234567|1|s|k|
Silk|E|234567|0||s|V
Silver Centurion|T|23456|0|bs|sh|
Silver Sable|S|234567|0|s|ky|
Silver Samurai|M|234567|0||u|
Silver Surfer|C|234567|0|||
Solvarch|T|67|1|bp|cdh|
Sorcerer Supreme|Y|234567|0||sn|
Spider-Gwen|E|234567|0||s|V
Spider-Ham|E|234567|1|||V
Spider-Man (Classic)|E|1234567|1|||VN
Spider-Man (Miles Morales)|E|234567|0||kd|VN
Spider-Man (Pavitr Prabhakar)|Y|234567|1||dq|V
Spider-Man (Stark Enhanced)|T|1234567|0|||V
Spider-Man (Stealth Suit)|S|234567|0||ds|V
Spider-Man (Supreme)|Y|234567|0||w|V
Spider-Man (Symbiote)|C|234567|1||art|VY
Spider-Man 2099|E|234567|0|z||V
Spider-Man Noir|S|234567|1|||V
Spider-Punk|E|234567|1|x||V
Spider-Slayer (J. Jonah Jameson)|T|234567|1|bp|ksfd|
Spider-Woman (Jessica Drew)|E|234567|0|pqls|kd|VN
Spiral|Y|234567|1||d|
Spot|E|234567|1|tz||
Squirrel Girl|S|23456|0||b|CN
Star-Lord|T|234567|0|||K
Star-Lord (Kitty Pryde)|T|234567|1||uh|
Star-Lord (Stellar-Forged)|S|67|1|||
Storm|M|234567|1|s|k|
Storm (Pyramid X)|M|234567|1|cf||
Stryfe|M|234567|0||qk|
Summoned Symbiote|X|1|0||a|Y
Sunspot|M|234567|0|i|i|N
Super-Skrull|C|234567|1|si|ui|
Superior Iron Man|C|234567|0||rwa|I
Symbioid (Cosmic)|C|2|0|||Y
Symbioid (Mutant)|M|2|0|||Y
Symbioid (Mystic)|Y|2|0||n|Y
Symbioid (Science)|E|2|0||p|Y
Symbioid (Skill)|S|2|0|||Y
Symbioid (Tech)|T|2|0||h|Y
Symbiote Supreme|Y|234567|0||dn|Y
Taskmaster|S|23456|0||ba|
Terrax|C|234567|1|sbdluk||
Thanos|C|234567|0||h|L
Thanos (Deathless)|C|67|0|cfp|a|
The Champion|C|23456|0|eh|ta|
The Destroyer|Y|234567|1|apbz|w|
The Hood|Y|234567|0|t|gkb|
The Leader|E|234567|1|p||
The Maker|T|234567|0|rt|h|
The Overseer|E|234567|0|negpt||
The Serpent|C|234567|0|khec|wut|
Thing|E|234567|1|bsange||
Thing (Victorious)|E|67|1|b|o|
Thor|C|23456|0||a|
Thor (Jane Foster)|Y|234567|0||gk|N
Thor (Ragnarok)|S|234567|1||ak|
Tigra|Y|234567|0||qn|
Titania|E|234567|0|zb|og|
Toad|M|234567|1|p|rs|
Ultron|T|234567|0|bp|b|RLK
Ultron (Classic)|T|1234567|0|pb|ph|R
Unstoppable Colossus|Y|23456|0|b|o|
Valkyrie|S|234567|0|t||
Venom|C|234567|0|ud|bta|Y
Venom the Duck|C|234567|1||b|Y
Venompool|C|234567|0|dusa|br|Y
Vision|T|1234567|0|pb|hd|R
Vision (Aarkus)|C|234567|1||wac|
Vision (Age of Ultron)|T|123456|0|pb|hd|R
Vision (Deathless)|T|67|0|pbcft|h|R
Viv Vision|T|234567|0|pbner|dhi|R
Void|E|234567|1|i|h|K
Vox|C|234567|0|pudk||H
Vulture|T|23456|0|i|i|S
War Machine|T|234567|0||a|
Warlock|T|234567|1|bpcf|dh|RK
Wasp|E|23456|0||qd|
Wave|E|234567|1|||
Werewolf By Night|Y|234567|0|h|wour|
White Tiger|Y|234567|1|n|dbn|N
Wiccan|Y|234567|0|ra|iq|N
Winter Soldier|S|23456|0||b|
Wolverine|M|123456|0||br|NC
Wolverine (Weapon X)|M|567|1|t|rob|C
Wolverine (X-23)|M|234567|0||rb|
Wong|Y|234567|1||rwoen|
Yelena Belova|S|234567|0|pb|b|
Yellowjacket|E|23456|0||dh|L
Yondu|T|234567|0|x|ahb|
Ægon|S|23456|0||b|`;

// * ganha com o despertar, ! pede assinatura alta
const TIERS = {
SSS:"Mister Sinister*;Archangel*!;Jean Grey*;Onslaught*!;Deadpool (X-Force)*;Okoye*;Black Tarantula*!;Crossbones*!;Baron Zemo;Doctor Bong*;Hercules*!;Heimdall*!;Karolina Dean*;Venom;The Serpent*;Knull*!;Thanos (Deathless)*;Hulkling;Doctor Doom*;Juggernaut*;Nico Minoru*!;Madelyne Pryor*;Kushala*!;Tigra*!;Doctor Strange*;Spider-Man (Pavitr Prabhakar)*;Ghost*!;Spider-Man (Stark Enhanced)*!;Yondu*!;Jack O'Lantern*;Bastion*!;Human Torch*!;Spider-Woman (Jessica Drew)*!;Sandman*!;Photon*!;She-Hulk (Deathless)*;Count Nefaria*!;Kate Bishop*;Ægon*!;Cosmic Ghost Rider*;Quake",
SS:"Captain Britain*!;Dazzler*!;Kitty Pryde*!;Sunspot;Wolverine (Weapon X)*;Apocalypse;Attuma*!;Thor (Ragnarok)*;Spider-Man (Stealth Suit)*!;Lumatrix;Star-Lord (Stellar-Forged);Shang-Chi*;Black Cat;Cull Obsidian*!;Gamora;Adam Warlock;Galan*;Scream*;Dark Phoenix;America Chavez*;Mojo*!;Wong;Magik*;Agatha Harkness*;Shocker*!;Guardian*!;Ant-Man (Future)*!;Arnim Zola*!;Ruby Thursday*!;Spider-Slayer (J. Jonah Jameson)*;Star-Lord*!;Peni Parker;Red Guardian*!;Silk*;Lizard*;Titania*;Luke Cage*;Cassandra Nova*!;Professor X*;Gentle*!;Northstar;Colossus*!;Black Panther (Civil War)*!;Hit-Monkey*;Nick Fury*;Spider-Man Noir;Chee'ilth;Yelena Belova*;Mantis;Kingpin*!;Gwenom;Hyperion*;Vox;Angela*!;Carina;Absorbing Man*!;Ghost Rider*!;Spiral*;Shathra;Werewolf By Night;Longshot;Ironheart*;Nimrod*!;The Maker*;Prowler*!;Solvarch*;Shuri;Sentinel*;Spider-Ham;Scorpion*;Hulk (Immortal);Anti-Venom*;She-Hulk*;Spider-Punk*",
S:"Dust*;Pixie*;Cyclops (Blue Team)*;Shatterstar*;Silver Samurai*;Bishop*;Colossus (Age of Apocalypse);Masacre;Elsa Bloodstone;Mr. Knight*;Valkyrie*!;Bullseye;Spider-Man (Symbiote);Odin;Medusa*;Thor*;Venompool;Ronan*!;Carnage*;Phyla-Vell*;Purgatory*;Blade (Stellar-Forged)*!;White Tiger;Spider-Man (Supreme)*;The Hood*;Guillotine 2099;Howard the Duck;Omega Sentinel*;Iron Man (Infamous);Red Skull*;Blue Marvel*;Void*!;Quicksilver*;Hulk*;Joe Fixit*;The Overseer*!;Wave*!;Storm (Pyramid X)*;Magneto;Storm*;Domino;Omega Red*!;Stryfe*;Mole Man*;Franken-Castle*!;Blade*!;Patriot;Ronin*!;Vision (Aarkus);Beta Ray Bill*;Hela*!;Venom the Duck;Superior Iron Man*;Gladiator*;Captain Marvel*!;Nova*!;Symbiote Supreme;Kindred*;Black Widow (Claire Voyant);Rintrah*;Diablo*;Warlock;Ultron*;Viv Vision;Iron Man;Lady Deathstrike*;Star-Lord (Kitty Pryde)*;Spider-Man 2099*;Falcon (Joaquín Torres)*;Spot*!;Sentry*;Mister Fantastic*!;Spider-Man (Classic)*!;Rhino*",
A:"Namor*!;Havok*;Cable*;Magneto (House of X)*;Wolverine*;Beast;M'Baku*;Jabari Panther*;Moondragon*;Korg*;Hawkeye*;Night Thrasher*!;Phoenix*;Super-Skrull*;Maestro (Cosmic);Gorr*;Doctor Voodoo*!;Man-Thing*;Sorcerer Supreme*;Sasquatch*;Wiccan*;Guillotine*;Scarlet Witch (Classic)*!;Hulkbuster*;Vision (Deathless)*;Vulture*;Doctor Octopus*;Punisher 2099*;The Leader*;Spider-Gwen*!;Invisible Woman*;Wasp;Captain America (Infinity War)*!;Invisible Woman (Victorious);Negasonic Teenage Warhead*;Iceman*;Emma Frost*!;Sabretooth*;Dani Moonstar*;Black Panther*;Black Widow (Deadly Origin)*;Falcon*!;Silver Sable*;Squirrel Girl*;Punisher;Annihilus*;Corvus Glaive*;Imperiosa;Sersi;Terrax*;The Destroyer*;Dragon Man*;Mordo;Dracula*;Thor (Jane Foster)*;Guillotine (Deathless)*;Ghost Rider (Robbie Reyes)*!;Arcade*;Nebula*;Captain America (Sam Wilson)*;Rocket Raccoon*;Cassie Lang*;Mister Negative;Abomination (Immortal)*;Green Goblin (Stellar-Forged);Spider-Man (Miles Morales)*!;High Evolutionary*!",
B:"Nightcrawler*;Old Man Logan*;Wolverine (X-23)*;Rogue;Gambit*;Taskmaster*;Killmonger*;Black Widow*!;Daredevil (Hell's Kitchen)*;Ikaris*;Proxima Midnight*;King Groot (Deathless)*;Air-Walker;Ms. Marvel (Kamala Khan)*;Ebony Maw*;Dormammu*;Isophyne*;Scarlet Witch;Loki*;Iron Man (Infinity War);Mysterio*;War Machine;Hobgoblin (Phil Urich);Hulk (Ragnarok)*!;Red Hulk*;Yellowjacket*;M.O.D.O.K.*;Mister Fantastic (Victorious);Psylocke*;Toad*;Sauron*!;Jubilee*;Gwenpool*;Agent Venom*;Karnak*;Kraven*;Misty Knight;Red Goblin*;Silver Surfer*;King Groot*;The Champion*;Black Bolt*;Mangog*;Enchantress*;Morningstar*;Mephisto*;Darkhawk*!;Psycho-Man;Civil Warrior*;Silver Centurion*;Jessica Jones*;Thing*;Morbius*!;Ant-Man;Human Torch (Victorious);Thing (Victorious)",
F:"Goldpool;Platinumpool;Cyclops (New Xavier School)*;Deadpool*;Moon Knight;Winter Soldier;Daredevil (Classic)*;Elektra;Groot;Drax;Ms. Marvel*;Captain Marvel (Classic);Thanos;Unstoppable Colossus;Iron Fist*;Iron Fist (Immortal);Green Goblin;Iron Patriot;Kang the Conqueror;Ultron (Classic);Vision*;Vision (Age of Ultron)*;Captain America;Captain America (WWII);Electro*;Abomination"};

// Bosses que não são jogáveis. X = Superior, com vantagem sobre todas as classes.
const BOSS = {"Black Widow (Scytalis)":"S","Hulk (Bahamet)":"E","Iron Man (Cerastes)":"T","Glykhan":"X","Superior Kang":"X","Kang the Conqueror (Act 7.3)":"T","Jane Foster (Lotan)":"Y","X-23 (Orochi)":"M","Dread Emperor Doom":"X","Carina (Chronoserpent)":"X","Chronoserpent":"X","Gwenmaster":"X","Gwenperion":"C","Ice Phoenix":"M","Spider-Witch":"Y","Punishing Angel":"?","Electro Luke":"?","Nightcarnage":"?","The Champion (Power Stone)":"X","The Grandmaster":"X","The Collector":"?","Maestro":"C","Nameless Collector":"?","Nameless Grandmaster":"?","Nameless Thanos":"C","Super Adaptoid (Hydra)":"?"};
const EVADE = "Spider-Man (Symbiote);Spider-Woman (Jessica Drew);Beast;Black Cat;Black Widow (Deadly Origin);Bullseye;Count Nefaria;Kate Bishop;Lumatrix;Negasonic Teenage Warhead;Nightcrawler;Ronin;Scorpion;Silk;Spider-Ham;Spider-Man (Stark Enhanced);Spider-Man (Stealth Suit);Ultron;Valkyrie".split(";");

// defensor > counters, pela ordem da fonte. "@b" = qualquer campeão imune a sangramento, "@T" = qualquer Tech.
const F="Lista da comunidade (fórum oficial, 2025)",G="MCOC Guide Blog",H="MCOCHUB";
const COUNTERS = [
[F,"Stryfe","Prowler;Ironheart"],[F,"Red Skull","Black Widow (Claire Voyant)"],[F,"The Hood","@b"],
[F,"She-Hulk","Chee'ilth"],[F,"War Machine","Kingpin"],[F,"Black Panther (Civil War)","The Serpent;Hercules"],
[F,"Mister Sinister","@T"],[F,"Diablo","Scorpion;Doctor Doom;Black Widow (Deadly Origin)"],[F,"Psycho-Man","Knull;The Serpent;Odin"],
[F,"Ebony Maw","Doctor Doom;Domino;Jack O'Lantern;Colossus"],[F,"Corvus Glaive","Doctor Doom;Shathra;White Tiger"],[F,"Proxima Midnight","Warlock;Human Torch;Colossus"],
[F,"Daredevil (Hell's Kitchen)","Storm;Storm (Pyramid X);Bishop"],[F,"Hercules","Jack O'Lantern;Guillotine 2099;Guardian"],[F,"Wasp","Titania;Spider-Man (Classic);Spider-Ham;Nick Fury;Silver Sable;Chee'ilth"],
[F,"Black Widow (Scytalis)","Apocalypse;Storm;Storm (Pyramid X);Bishop"],
[F,"Vision","Spiral;Odin;Hercules;Cosmic Ghost Rider"],[F,"Black Panther","Vision (Aarkus);Hyperion;Storm"],[F,"Scarlet Witch","Human Torch;The Overseer;Titania"],
[F,"Elektra","Bishop;Human Torch;Cosmic Ghost Rider"],[F,"Domino","Shuri;Silver Sable"],[F,"Deadpool (X-Force)","Sentinel;Nimrod"],
[F,"Joe Fixit","Chee'ilth;Nick Fury;Baron Zemo;Jabari Panther;Black Panther;Black Cat"],[F,"Nimrod","Black Widow (Claire Voyant);Tigra"],[F,"Ronan","Hercules"],
[F,"Morningstar","Warlock;Iceman"],[F,"Scorpion","Valkyrie"],[F,"Masacre","Sentinel;Arnim Zola;@b"],
[F,"Sersi","Longshot;Shathra;Kushala;Mordo"],[F,"Kitty Pryde","Nimrod;Jack O'Lantern;Ironheart"],[F,"Peni Parker","Venom;Galan;Vox;Hulkling"],
[F,"Hulk (Bahamet)","Valkyrie;Chee'ilth;Kingpin"],
[F,"Vulture","Hulkling;Venom;Venompool;Terrax;Galan"],[F,"Gorr","Shathra;Morningstar;Black Widow (Claire Voyant);Longshot"],[F,"Omega Sentinel","Galan;Hulkling;Terrax"],
[F,"Mephisto","Human Torch;Sunspot"],[F,"Attuma","Shuri;Stryfe"],[F,"Dormammu","Spider-Ham;@E"],
[F,"Knull","Abomination (Immortal);Doctor Doom"],[F,"Anti-Venom","Silver Sable;Chee'ilth;Ironheart;Baron Zemo;Vision (Aarkus);Black Widow (Deadly Origin)"],
[F,"Wong","@E"],[F,"Misty Knight","Diablo;Bishop;Sunspot;Hit-Monkey;Morbius"],[F,"Thing","Silver Sable;Valkyrie;Crossbones"],
[F,"Quicksilver","Kate Bishop;Hit-Monkey"],[F,"Bishop","Iron Man (Infamous);Sentinel"],[F,"Havok","Colossus"],
[F,"Iron Man (Cerastes)","Cosmic Ghost Rider;Gorr;Odin;Angela;Hercules;Galan;Hulkling;Venompool;Venom;Sersi"],
[F,"Howard the Duck","The Serpent;Ironheart;Hyperion;Gorr"],[F,"America Chavez","@z"],[F,"Ægon","Bishop;Storm;Storm (Pyramid X)"],
[F,"Ikaris","Tigra;Morningstar;Shathra"],[F,"Professor X","Spiral;Professor X"],[F,"Black Cat","Ebony Maw"],
[F,"Sasquatch","Count Nefaria;Titania;Spider-Ham;The Overseer"],[F,"Emma Frost","Juggernaut;Scorpion;Ant-Man (Future)"],
[F,"Omega Red","Nimrod;Warlock;Omega Sentinel;Viv Vision;Shuri"],[F,"Terrax","The Serpent;Shathra;Abomination (Immortal)"],
[F,"Jessica Jones","Chee'ilth"],[F,"Spider-Man (Supreme)","Human Torch;Titania;Spider-Ham;Domino"],[F,"Captain America (Sam Wilson)","Venom;Terrax"],
[F,"Glykhan","Storm;Storm (Pyramid X);Magneto;Cyclops (Blue Team);Juggernaut"],
[G,"Red Goblin","Ronan;Tigra;Magik;Doctor Doom;Black Widow (Claire Voyant)"],[G,"Hulk (Immortal)","Nick Fury;Kingpin;Hit-Monkey;Mole Man;Shang-Chi;Ægon;Warlock;Hercules"],
[G,"Spider-Man (Stealth Suit)","Falcon;Magneto;Venom;Nick Fury;Apocalypse"],[G,"Symbiote Supreme","Magik;Human Torch;Red Hulk;Archangel;Spider-Man 2099;Thing"],
[G,"Cable","Magik;Doctor Doom;Magneto;Ghost;Cosmic Ghost Rider;Hercules"],
[H,"Kang the Conqueror (Act 7.3)","Doctor Doom;Hercules;Nick Fury;Cosmic Ghost Rider;The Serpent;Hyperion;Colossus"],
[H,"Superior Kang","Human Torch;Hulk (Immortal);Ultron;Cosmic Ghost Rider;Venom;Hulkbuster;Black Widow (Claire Voyant);King Groot;Odin;Hercules;The Serpent"],
[H,"Doctor Doom","Human Torch;Photon;Abomination (Immortal);Quicksilver;Red Guardian;Scorpion;Void"],
[H,"Baron Zemo","Iceman;Juggernaut;Storm;Storm (Pyramid X);The Hood;Valkyrie"],[H,"Jean Grey","Jack O'Lantern;Jean Grey;The Maker"],
[H,"Onslaught","Bastion;Jack O'Lantern;The Maker"],[H,"Hulkling","Black Cat;Nico Minoru;Tigra;White Tiger;Wiccan"]];

// Dicas curtas para os bosses cujas mecânicas foram lidas por inteiro
const TIPS = {
"Kang the Conqueror (Act 7.3)":"Ele pede 0, 1, 2 ou 3 barras. Tem esse número quando o tempo acaba, ou derruba-o com o especial correspondente, e ganhas uma carga. Precisas de 3, 4 e 6 cargas nas fases 1, 2 e 3. Nos 2% finais só o teu SP3 lhe tira vida.",
"Superior Kang":"Junta 10 cargas com parries no momento certo ou a desviar dos raios e ele fica vulnerável 20 segundos. Bónus de dano por fase: buffs únicos teus, debuffs únicos nele, total de buffs teus, debuffs de dano nele. Willpower e Despair não funcionam.",
"Glykhan":"Só recebe dano em combos que comecem a punir o pesado ou os especiais dele. Imortalidade e indestrutível dão-lhe logo o SP3.",
"Carina (Chronoserpent)":"Devolve o projétil dela com parry, auto-block ou soltando um pesado para lhe pôr Chrono Corruption. É essa corrupção que lhe tira a vida durante o SP2.",
"Iron Man (Cerastes)":"Parte as três armaduras: striker, ataque pesado e bater no auto-block depois do SP1. Com as três partidas, fica atordoado."};

const STORY = {
"1":["Act 1",`1-1-1 Surrender (Doctor Octopus)
1-1-2 The Prize (Ant-Man)
1-1-3 Pursuit (Angela)
1-1-4 Sneak Attack (Iron Fist)
1-1-5 Pathways (Loki)
1-1-6 Malice (Red Skull)`],
"2":["Act 2",`2-1-1 New Recruits (Deadpool)
2-1-2 The Mad Titan (Black Panther)
2-1-3 Evolution (Abomination)
2-1-4 Adaptation (Phoenix)
2-1-5 Unstoppable (Electro)
2-1-6 Conquered (Kang the Conqueror)`],
"3":["Act 3",`3-1-1 A New Foe (Iron Fist)
3-1-2 Introduction (Scarlet Witch (Classic))
3-1-3 Power Source (Cyclops (New Xavier School))
3-1-4 Transcended (Colossus)
3-1-5 Manipulator (Drax)
3-1-6 The Automaton (Star-Lord)
3-2-1 The Doctor (Punisher)
3-2-2 The Captain (Black Panther)
3-2-3 The Rocket (Captain America)
3-2-4 The Creator (Spider-Man (Classic))
3-2-5 The Original (Rhino)
3-2-6 Thanos Enters (Thanos)`],
"4":["Act 4",`4-1-1 Realm Reborn (Doctor Strange)
4-1-2 A Little Help (Ant-Man)
4-1-3 Incognito (Superior Iron Man)
4-1-4 Symbioids (Colossus)
4-1-5 Dark Times (Hulkbuster)
4-1-6 Trust (Black Widow)
4-2-1 Linked Might (Symbioid (Cosmic))
4-2-2 The Guillotine Drops (Cyclops (New Xavier School))
4-2-3 Straight Outta Queens (Yellowjacket)
4-2-4 Asgard's Champion (Moon Knight)
4-2-5 Dark Presence (Scarlet Witch (Classic))
4-2-6 Defiance (Joe Fixit)
4-3-1 Triumphant Return (Daredevil (Classic))
4-3-2 Dark Omen (Luke Cage)
4-3-3 Threats (War Machine)
4-3-4 Inscrutable (Deadpool (X-Force))
4-3-5 Ace in the Hole (Magik)
4-3-6 Stand Resolute (Venom)
4-4-1 Allegiances (Storm)
4-4-2 Plan in Action (Thor (Jane Foster))
4-4-3 Dauntless (Elektra)
4-4-4 Known Unknowns (Groot)
4-4-5 Surge of Power (Guillotine)
4-4-6 Culmination (Maestro)`],
"5":["Act 5",`5-1-1 Fair Play (Kang the Conqueror)
5-1-2 Weaponized (Moon Knight)
5-1-3 Back and Forth (Iron Patriot)
5-1-4 Taunted (Venom)
5-1-5 Overloaded (Electro)
5-1-6 Dark Angel (Archangel)
5-2-1 Weird Science (Psylocke)
5-2-2 Strange Bedfellows (The Hood)
5-2-3 The Don (Joe Fixit)
5-2-4 Lines in the Sand (Storm)
5-2-5 Insurrection (Daredevil (Classic))
5-2-6 Abrogation (The Collector)
5-3-1 Game Begins Anew (Mordo)
5-3-2 Light in the Tunnel (Howard the Duck)
5-3-3 Dire Warning (Rogue)
5-3-4 Foul Conclusion (Hyperion)
5-3-5 Force of Will (Black Panther (Civil War))
5-3-6 Fitting Punishment (Green Goblin)
5-4-1 Contact (Punisher 2099)
5-4-2 Friends and Foes (Morningstar)
5-4-3 Calculations (Hela)
5-4-4 Do the Impossible (M.O.D.O.K.)
5-4-5 Break the Unbreakable (Mephisto)
5-4-6 Fight the Power (Ultron (Classic))`],
"6":["Act 6",`6-1-1 Tentative Steps (Sabretooth)
6-1-2 Worlds of Potential (Ultron (Classic))
6-1-3 A Father's Concern (Ghost)
6-1-4 Pieces in Play (Loki)
6-1-5 The Only Game in Town (Crossbones)
6-1-6 Birthright (Sentinel)
6-2-1 Power's Purpose (Symbiote Supreme)
6-2-2 Severed (Mister Sinister)
6-2-3 Headstrong (Omega Red)
6-2-4 Criminal Elements (Kingpin)
6-2-5 Mistrust (Mordo)
6-2-6 Round Two (The Champion (Power Stone))
6-3-1 The World of Today (Medusa)
6-3-2 Overhang (Nick Fury)
6-3-3 Revolt (Havok)
6-3-4 Winter Morning (Iron Man (Infinity War))
6-3-5 The World for the People (Mysterio)
6-3-6 Footsteps from Darkness (Captain America (Infinity War))
6-4-1 Troubleshooting Star (Iceman)
6-4-2 One-Eyed Slugger (Thor (Ragnarok))
6-4-3 Receive You (Darkhawk)
6-4-4 Interplanetary Spark (Captain Marvel)
6-4-5 Judgement (Super Adaptoid (Hydra))
6-4-6 Reign (The Grandmaster)`],
"7":["Act 7",`7-1-1 Reboot (Black Widow (Deadly Origin), Yondu, Black Widow (Claire Voyant))
7-1-2 Break Out (Green Goblin, Venom, Rhino)
7-1-3 Recycle (Hulkbuster, Red Hulk, Vision (Aarkus))
7-1-4 Usurp (Juggernaut, Hela, Wolverine (Weapon X))
7-1-5 Mashup (Punishing Angel, Electro Luke, Nightcarnage)
7-1-6 Remix (Ice Phoenix, Spider-Witch, Gwenperion)
7-2-1 Wakeup (Magneto, Mole Man, M.O.D.O.K.)
7-2-2 Zoning (Magneto (House of X), Guardian, Tigra)
7-2-3 Footsies (Hit-Monkey, Venom the Duck, Punisher 2099)
7-2-4 Poke (Abomination (Immortal), Nova, Man-Thing)
7-2-5 Frame by Frame (Platinumpool, Void, Dragon Man)
7-2-6 Negative Edge (Gwenmaster)
7-3-1 Uncertainty (Ultron (Classic), Red Goblin, Taskmaster)
7-3-2 Dichotomy (Cosmic Ghost Rider, Hulk (Immortal), Old Man Logan)
7-3-3 Bootstrap (Spider-Man (Stark Enhanced), Spider-Ham, Spider-Man (Stealth Suit))
7-3-4 Cruel to Be Kind (Symbiote Supreme, Doctor Strange, Sorcerer Supreme)
7-3-5 All Ravens Are Black (Elsa Bloodstone, Warlock, Cable)
7-3-6 Death May Die (Kang the Conqueror (Act 7.3))
7-4-1 Manifest Destiny (Guillotine 2099, Darkhawk, Ultron)
7-4-2 Tempting Fate (Sabretooth, Crossbones, Yellowjacket)
7-4-3 Paradise Lost (King Groot, Mangog, Purgatory)
7-4-4 Between the Eons (Mojo, Annihilus, Super-Skrull)
7-4-5 Future Tense (Mister Negative, Killmonger, Namor)
7-4-6 No Tomorrow (Superior Kang)`],
"8":["Act 8",`8-1-1 Old Sins (Red Skull, The Hood, Stryfe)
8-1-2 Dark Horse (Black Panther (Civil War), War Machine, She-Hulk)
8-1-3 The Valley (Diablo, Mister Sinister, Psycho-Man)
8-1-4 Me and Mine (Ebony Maw, Corvus Glaive, Proxima Midnight)
8-1-5 Without a Doubt (Hercules, Wasp, Daredevil (Hell's Kitchen))
8-1-6 Pitch Black (Black Widow (Scytalis))
8-2-1 Reflection (Scarlet Witch, Vision, Black Panther)
8-2-2 Refraction (Elektra, Domino, Deadpool (X-Force))
8-2-3 Diffraction (Nimrod, Joe Fixit, Ronin)
8-2-4 Looking Glass (Morningstar, Scorpion, Masacre)
8-2-5 Prism (Sersi, Peni Parker, Kitty Pryde)
8-2-6 Superposition (Hulk (Bahamet))
8-3-1 Reality Check (Gorr, Vulture, Omega Sentinel)
8-3-2 Shame the Devil (Mephisto, Dormammu, Attuma)
8-3-3 The Sun, The Moon (Knull, Venompool, Anti-Venom)
8-3-4 High Fidelity (Wong, Thing, Misty Knight)
8-3-5 Children and Fools (Havok, Bishop, Quicksilver)
8-3-6 Stranger Than Fiction (Iron Man (Cerastes))
8-4-1 The More You Know (Howard the Duck, Ægon, America Chavez)
8-4-2 Tell No Tales (Ikaris, Professor X, Black Cat)
8-4-3 Bite the Hand (Valkyrie, Sasquatch, Emma Frost)
8-4-4 Heads or Tails (Spot, Terrax, Omega Red)
8-4-5 Hope Springs (Jessica Jones, Spider-Man (Supreme), Captain America (Sam Wilson))
8-4-6 The Bell Tolls (Glykhan)`],
"9":["Act 9",`9-1-1 Party Crashers (Hulk (Ragnarok), Longshot, Silver Surfer)
9-1-2 Welcome Wagon (Storm (Pyramid X), Silver Centurion, Jabari Panther)
9-1-3 No Stone Unturned (The Overseer, Sauron, Galan)
9-1-4 Misery Loves Company (Vox, Lady Deathstrike, Black Widow (Claire Voyant))
9-1-5 Free For All (Sandman, Kraven, Shocker)
9-1-6 Sow the Wind (X-23 (Orochi))
9-2-1 Penance (Kate Bishop, Rintrah, Toad)
9-2-2 Signs and Portents (Cassie Lang, Shuri, Nightcrawler)
9-2-3 Heresy (Spider-Man (Classic), Iron Man (Infamous), Storm)
9-2-4 Apostasy (Baron Zemo, Absorbing Man, Titania)
9-2-5 Blasphemy (Medusa, Black Bolt, Karnak)
9-2-6 Excommunication (Jane Foster (Lotan))
9-3-1 Baron (Loki, Korg, Heimdall)
9-3-2 Lord (Cyclops (Blue Team), Captain America (Infinity War), Iron Man (Infinity War))
9-3-3 Consul (Doctor Octopus, Purgatory, Mister Sinister)
9-3-4 Governor (Red Goblin, Mister Negative, Namor)
9-3-5 Elector (Silver Sable, The Leader, Super-Skrull)
9-3-6 Emperor (Dread Emperor Doom)
9-4-1 Harm (Moondragon, Shathra, Joe Fixit)
9-4-2 Regret (Spider-Woman (Jessica Drew), Arnim Zola, Crossbones)
9-4-3 Responsibility (Apocalypse, Count Nefaria, Arcade)
9-4-4 Repair (Phoenix, Jean Grey, Dark Phoenix)
9-4-5 Forgiveness (Civil Warrior, Ægon, Guillotine)
9-4-6 Change (Carina (Chronoserpent))`],
"E":["Epílogo",`E-1-1 Spell and Warrior (Hulkbuster, Scarlet Witch, Hulk (Ragnarok))
E-1-2 Twisting Form (Black Widow (Scytalis))
E-1-3 Wing and Sting (Superior Iron Man, Captain America (Sam Wilson), Black Widow (Deadly Origin))
E-1-4 Deep Below (Hulk (Bahamet))
E-2-1 Nomad and Curse (Maestro, Captain America (Infinity War), Black Widow (Claire Voyant))
E-2-2 Horned Destroyer (Iron Man (Cerastes))
E-2-3 Future and Stitch (Cosmic Ghost Rider, Punisher 2099, Franken-Castle)
E-2-4 Plague Cloud (Glykhan)
E-3-1 Void and Dark (Lady Deathstrike, Cassandra Nova, Magik)
E-3-2 Forked Branches (X-23 (Orochi))
E-3-3 Spark and Ravens (The Destroyer, Thor (Ragnarok), Odin)
E-3-4 Coiled Storm (Jane Foster (Lotan))
E-4-1 Thinker and Plotter (Iron Man (Infamous), Mister Fantastic, Doctor Doom)
E-4-2 Cosmic Supremacy (Dread Emperor Doom)
E-4-3 Daughter and Elder (Carina (Chronoserpent))
E-4-4 Closed Loop (Chronoserpent)`]};

// Um caminho documentado por missão (MCOC Guide Blog)
const PATHS = {
"7-3-1":"Thor (Jane Foster);Red Goblin;Masacre;Magneto (House of X);Tigra;Hyperion",
"7-3-2":"Ultron;Jubilee;Hulkbuster;Black Panther (Civil War);Howard the Duck;Emma Frost",
"7-3-3":"Black Panther;Wasp;Taskmaster;America Chavez;Korg;Thing",
"7-3-4":"Stryfe;Guillotine 2099;Punisher;Dragon Man;Psycho-Man;Mister Negative",
"7-3-5":"Jubilee;Ronin;Mister Sinister;Rhino;Black Widow;Apocalypse",
"7-3-6":"Luke Cage;Sabretooth;Thor (Ragnarok);Nightcrawler;Green Goblin;Emma Frost"};

const OTHER = [
{id:"c1",cat:"carina",name:"Mystic Dispersed (vol. 1)",sub:"5.3.1 só com 3★ que não sejam Mystic",boss:["Mordo"],rule:{stars:[3],not:"Y"}},
{id:"c2",cat:"carina",name:"Miike's Revenge (vol. 1)",sub:"5.2.6 só com os dois Cyclops, 3★ ou menos",boss:["The Collector"],size:2,rule:{stars:[1,2,3],names:["Cyclops (New Xavier School)","Cyclops (Blue Team)"]}},
{id:"c3",cat:"carina",name:"Asgardian Cheddar (vol. 1)",sub:"5.4.6 só com Loki 3★",boss:["Ultron (Classic)"],size:1,rule:{stars:[3],names:["Loki"]}},
{id:"c4",cat:"carina",name:"1992-1997 (vol. 1)",sub:"6.1.5 só com X-Men clássicos 5★",boss:["Crossbones"],rule:{stars:[5],names:["Beast","Gambit","Wolverine","Rogue","Jubilee","Storm","Cyclops (Blue Team)","Nightcrawler"]}},
{id:"c5",cat:"carina",name:"Astral Anger (vol. 1)",sub:"6.2.5 só com Cosmic 5★",boss:["Mordo"],rule:{stars:[5],cls:"C"}},
{id:"c6",cat:"carina",name:"Super Punchout (vol. 1)",sub:"6.2.6 só com Kamala Khan 5★ ou 6★",boss:["The Champion (Power Stone)"],size:1,rule:{stars:[5,6],names:["Ms. Marvel (Kamala Khan)"]}},
{id:"c7",cat:"carina",name:"Dance Off (vol. 1)",sub:"Labyrinth of Legends só com Star-Lord 4★",boss:[],size:1,rule:{stars:[4],names:["Star-Lord"]}},
{id:"c8",cat:"carina",name:"O Canada (vol. 1)",sub:"Labyrinth of Legends só com canadianos 4★",boss:[],rule:{stars:[4],tags:"C"}},
{id:"c9",cat:"carina",name:"Inhuman Stamina (vol. 1)",sub:"Labyrinth of Legends só com Inhumans 4★",boss:[],rule:{stars:[4],tags:"H"}},
{id:"c10",cat:"carina",name:"New Heroes and Foes (vol. 2)",sub:"6.3.1 só com New Avengers ou Villains of the Contest 5★",boss:["Medusa"],rule:{stars:[5],tags:"NL"}},
{id:"c11",cat:"carina",name:"Sick Beast of a Player (vol. 2)",sub:"6.3.3 só com Doctor Octopus 5★ ou 6★",boss:["Havok"],size:1,rule:{stars:[5,6],names:["Doctor Octopus"]}},
{id:"c12",cat:"carina",name:"Revolution (vol. 2)",sub:"6.4.6 só com Hulk, Thor (Ragnarok) e Korg",boss:["The Grandmaster"],size:3,rule:{names:["Hulk (Ragnarok)","Thor (Ragnarok)","Korg"]}},
{id:"c13",cat:"carina",name:"Mutant Domination (vol. 2)",sub:"Abyss of Legends só com Mutants",boss:["Nameless Collector"],rule:{cls:"M"}},
{id:"c14",cat:"carina",name:"Come Out to Play? (vol. 2)",sub:"Green Goblin no Abyss só com Sinister Six, Spider-Verse Heroes ou Symbiote",boss:["Green Goblin"],rule:{tags:"SVY"}},
{id:"c15",cat:"carina",name:"Carina's Challengers (vol. 2)",sub:"Abyss of Legends só com Carina's Challengers",boss:["Nameless Collector"],rule:{tags:"K"}},
{id:"c16",cat:"carina",name:"Teams Aplenty (vol. 2)",sub:"Realm of Legends só com A-Force ou Illuminati 3★",boss:["Winter Soldier","Ronan","Rhino","Cyclops (New Xavier School)"],all:1,rule:{stars:[3],tags:"AI"}},
{id:"c17",cat:"carina",name:"King of the Combo (vol. 2)",sub:"Realm of Legends só com Ægon 3★",boss:["Winter Soldier","Ronan","Rhino","Cyclops (New Xavier School)"],all:1,size:1,rule:{stars:[3],names:["Ægon"]}},
{id:"c18",cat:"carina",name:"Hunk of Junk (vol. 2)",sub:"Realm of Legends só com Robots 3★",boss:["Winter Soldier","Ronan","Rhino","Cyclops (New Xavier School)"],all:1,rule:{stars:[3],tags:"R"}},
{id:"s1",cat:"especial",name:"Realm of Legends",sub:"Permanente",boss:["Winter Soldier","Ronan","Rhino","Cyclops (New Xavier School)"],all:1},
{id:"s2",cat:"especial",name:"Labyrinth of Legends",sub:"Everest, a partir de Uncollected",boss:[]},
{id:"s3",cat:"especial",name:"Abyss of Legends",sub:"Everest, a partir de Cavalier",boss:["Nameless Collector"]},
{id:"s4",cat:"especial",name:"The Necropolis",sub:"Everest, a partir de Paragon",boss:["Nameless Grandmaster"]},
{id:"s5",cat:"especial",name:"The Grandmaster's Gauntlet",sub:"Everest",boss:["Nameless Thanos"]},
{id:"s6",cat:"especial",name:"Revenge of Legends",sub:"Bosses do Realm of Legends por ordem inversa",boss:["Winter Soldier"]},
{id:"s7",cat:"especial",name:"Deathless Mausoleum",sub:"Permanente",boss:[]},
{id:"s8",cat:"especial",name:"Paragon Gauntlet",sub:"Bosses da Event Quest do mês, equipa de 3",boss:[],size:3},
{id:"e1",cat:"evento",name:"Event Quest: Disassembled",sub:"Dezembro de 2026",boss:[]},
{id:"e2",cat:"evento",name:"Bot Farm Coliseum",sub:"Side quest até 6 de janeiro, um campeão por luta",boss:[],size:1},
{id:"e3",cat:"evento",name:"Side quest",sub:"Qualquer side quest ativa",boss:[]},
{id:"e4",cat:"evento",name:"Torre de evento",sub:"Banquete e outras torres",boss:[]},
{id:"e5",cat:"evento",name:"Incursions",sub:"Equipa de 3",boss:[],size:3},
{id:"e6",cat:"evento",name:"Incursions: Doom's Dojo",sub:"Terminou a 23 de dezembro. Exige os Victorious Four",boss:["Doctor Doom","Iron Man (Infamous)"],all:1,size:4,rule:{stars:[6,7],names:["Human Torch (Victorious)","Invisible Woman (Victorious)","Mister Fantastic (Victorious)","Thing (Victorious)"]}},
{id:"g1",cat:"siege",name:"Siege: Gatekeeper",sub:"Só entram campeões 4★. O boss roda, por isso indica-o abaixo",boss:[],size:1,rule:{stars:[4]}},
{id:"g2",cat:"siege",name:"Siege: Overlord",sub:"10 tentativas por dia. Os nós mudam com a vida do boss",boss:[],size:1},
{id:"a1",cat:"alianca",name:"Alliance War, ataque",sub:"Equipa de 3. Indica os defensores do teu caminho",boss:[],size:3},
{id:"a2",cat:"alianca",name:"Alliance Quest",sub:"Equipa de 3",boss:[],size:3},
{id:"a3",cat:"alianca",name:"Battlegrounds, Season 44",sub:"Até 6 de janeiro. No Gladiator Circuit, cada debuff no defensor tira 20% à redução de dano dele",boss:[],size:5}];

// estátua|classe|principal|secundários (cada um é um conjunto de runas)
const STAT = `Apocalypse|M|Critical Resistance|Critical Damage,Physical Penetration,Energy Resistance,Armor,Physical Resistance
Colossus|M|Armor|Physical Resistance,Armor Penetration,Energy Resistance,Critical Damage,Block Proficiency
Domino|M|Energy Penetration|Critical Damage,Physical Penetration,Energy Resistance,Armor,Physical Resistance
Magneto|M|Special Damage|Physical Resistance,Armor Penetration,Energy Resistance,Critical Damage,Block Proficiency
Bullseye|S|Critical Rating|Special Damage,Armor,Energy Resistance,Critical Damage,Critical Resistance
Karnak|S|Critical Damage|Energy Penetration,Critical Rating,Physical Penetration,Armor,Physical Resistance
Moondragon|S|Energy Resistance|Energy Penetration,Critical Rating,Physical Penetration,Armor,Physical Resistance
Punisher|S|Physical Resistance|Special Damage,Armor,Energy Resistance,Critical Damage,Critical Resistance
Captain America (Infinity War)|E|Block Proficiency|Armor,Energy Resistance,Critical Rating,Critical Damage,Critical Resistance
Human Torch|E|Energy Resistance|Block Proficiency,Critical Resistance,Energy Penetration,Armor,Physical Resistance
Morbius|E|Physical Penetration|Block Proficiency,Critical Resistance,Energy Penetration,Armor,Physical Resistance
Thing|E|Physical Resistance|Armor,Energy Resistance,Critical Rating,Critical Damage,Critical Resistance
Doctor Doom|Y|Energy Penetration|Block Proficiency,Critical Resistance,Critical Damage,Physical Penetration,Special Damage
Kushala|Y|Energy Resistance|Physical Resistance,Armor,Critical Rating,Critical Damage,Critical Resistance
The Destroyer|Y|Block Proficiency|Armor,Energy Resistance,Critical Rating,Critical Damage,Critical Resistance
Unstoppable Colossus|Y|Armor|Block Proficiency,Critical Resistance,Critical Damage,Physical Penetration,Special Damage
Heimdall|C|Block Proficiency|Energy Penetration,Critical Damage,Physical Penetration,Armor Penetration,Armor
Hulkling|C|Armor Penetration|Special Damage,Energy Resistance,Critical Rating,Critical Damage,Block Proficiency
Superior Iron Man|C|Armor|Special Damage,Energy Resistance,Critical Rating,Critical Damage,Block Proficiency
Terrax|C|Critical Resistance|Energy Penetration,Critical Damage,Physical Penetration,Armor Penetration,Armor
Iron Man (Infinity War)|T|Critical Resistance|Energy Resistance,Physical Resistance,Special Damage,Armor,Critical Rating
Prowler|T|Critical Damage|Physical Resistance,Special Damage,Armor,Energy Resistance,Critical Rating
Red Skull|T|Energy Resistance|Critical Resistance,Energy Penetration,Armor Penetration,Armor,Physical Resistance
Spider-Man (Stark Enhanced)|T|Physical Penetration|Critical Resistance,Energy Penetration,Armor Penetration,Armor,Physical Resistance`;
const BATTLE = `Gambit|M;Mister Sinister|M;Storm|M;Wolverine|M;Black Panther|S;Black Widow|S;Valkyrie|S;Winter Soldier|S;Ant-Man|E;Captain America|E;Hulk|E;Spider-Man 2099|E;Ghost Rider|Y;Iron Fist|Y;Juggernaut|Y;Scarlet Witch|Y;Gamora|C;Ms. Marvel|C;The Cosmic Egg|C;Thor|C;Venom|C;Green Goblin|T;Hulkbuster|T;Sentinel|T;Vision|T`;
// campeão|battlecast|statcast (MCOC Scout)
const PAIR = `Doctor Doom|Scarlet Witch|Kushala
Baron Zemo|Black Widow|Bullseye
Kingpin|Black Panther|Bullseye
Silk|Hulk|Morbius
The Serpent|Thor|Terrax
Onslaught|Mister Sinister|Domino
Jean Grey|Storm|Apocalypse
Jack O'Lantern|Green Goblin|Prowler
Warlock|Green Goblin|Prowler
Nimrod|Hulkbuster|Red Skull
Titania|Hulk|Morbius
Hulkling|Thor|Hulkling
Hercules|Thor|Superior Iron Man
Heimdall|Thor|Superior Iron Man
Shang-Chi|Black Panther|Karnak
Venom|Venom|Superior Iron Man
Ironheart|Sentinel|Prowler
Solvarch|Green Goblin|Red Skull
Ægon|Black Panther|Bullseye
Angela|Thor|Heimdall
Apocalypse|Storm|Apocalypse
Dormammu|Scarlet Witch|Kushala`;
