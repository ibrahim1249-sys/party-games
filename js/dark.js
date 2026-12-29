// After Dark: the 18+ prompts. Same shape as content.js.
let dark = false;
const C = k => (dark && DARK[k]) || CONTENT[k];
const DARK = {
  bluff: [
    ["Relative to its body size, the barnacle has one of the animal kingdom's longest ____.", "penises", "penis", "dick", "cock"],
    ["Bonobos often settle their arguments with ____.", "sex", "orgies"],
    ["Graham crackers come from a bland diet that was meant to curb ____.", "lust", "masturbation", "horniness", "sexual urges"],
    ["The word \"orchid\" comes from the Greek word for ____.", "testicle", "testicles", "balls"],
    ["The word \"vanilla\" shares a Latin root with the word ____.", "vagina"],
    ["In Latin, \"vagina\" literally meant a ____.", "sheath", "sword sheath", "scabbard"],
    ["A male porcupine warms up his date by ____ her.", "peeing on", "urinating on", "pissing on"],
    ["Viagra was first being developed to treat ____.", "chest pain", "angina", "heart problems"],
    ["Casanova claimed to start his day by eating 50 ____.", "oysters"],
    ["Reykjavik, Iceland has a whole museum about ____.", "penises", "penis", "dicks"],
    ["A male giraffe finds out if a female is in the mood by tasting her ____.", "pee", "urine", "piss"],
    ["Right after finishing, a male honeybee ____.", "dies", "drops dead"],
    ["Some flatworms decide who gets pregnant by ____.", "penis fencing", "sword fighting with their penises", "fighting with their penises"],
    ["A female kangaroo has three ____.", "vaginas"],
    ["In ancient Egypt, one recipe for birth control used crocodile ____.", "dung", "poop", "shit"],
    ["In the Second World War, soldiers put condoms over their ____.", "rifle barrels", "guns", "rifles", "gun barrels"],
    ["There's a real town in Newfoundland called ____.", "Dildo"],
    ["An Austrian village changed its name because tourists kept stealing the signs. It used to be called ____.", "Fucking"],
    ["The echidna's penis has four ____.", "heads"],
    ["A duck's penis is shaped like a ____.", "corkscrew", "spiral"],
    ["Male snakes come equipped with two ____.", "penises", "dicks"],
    ["A banana slug will sometimes end a hookup by chewing off its partner's ____.", "penis", "dick"],
    ["Every spring, a festival in Kawasaki, Japan parades a giant pink ____ through the streets.", "penis", "dick"],
    ["The word \"avocado\" traces back to an Aztec word also linked to ____.", "testicles", "balls", "testicle"],
    ["When seahorses mate, the one who ends up pregnant is the ____.", "male", "dad", "father", "man"]
  ],
  punch: [
    "The worst thing to moan by accident", "A terrible safe word", "What the neighbours actually heard", "The least sexy thing to whisper in someone's ear",
    "The worst thing to find in a hotel nightstand", "A sex toy that should never have been invented", "What the vibrator would say if it could talk", "An honest dating app bio",
    "The worst place to get a boner", "A rejected flavour of lube", "The title of a low-budget porno set in Saskatchewan", "The worst thing to say right after sex",
    "Something you shouldn't say during a threesome", "The real reason the bed broke", "A bad name for a strip club", "What Mrs. Claus gets up to on December 24th",
    "The worst reply to a nude", "A stripper name that would earn zero dollars", "How to ruin a perfectly good handjob", "The worst reason to stop halfway through",
    "A position the Kama Sutra left out", "What your browser history says about you", "The worst song to have sex to", "A terrible thing to use as a substitute for a condom",
    "The walk of shame, described as a hockey play", "What the Uber driver saw in the back seat", "The most awkward thing to have in your hand when your in-laws walk in", "A one-star review of your ex in bed",
    "The worst thing to yell at climax", "A kink so specific only one person has it", "What really happens at the company retreat", "The least romantic way to ask for butt stuff",
    "A bad place to put whipped cream", "What the doctor said when he pulled it out", "The worst tattoo to find on a one-night stand", "A fast food slogan that also works in bed",
    "The dirtiest thing you can say using only construction words", "The one thing that instantly kills the mood"
  ],
  sketch: "blue balls,boner,booty call,bondage,bra,camel toe,condom,cougar,cuddling,dildo,dirty talk,doggy style,dominatrix,edible underwear,fake orgasm,first date,foreplay,friends with benefits,fuzzy handcuffs,g-string,glory hole,hangover,hickey,hot tub hookup,lap dance,lingerie,love triangle,lube,massage,mile high club,milf,morning wood,motorboat,naked yoga,nipple clamps,nudist beach,one night stand,orgy,pole dancing,porn star,premature,pubes,quickie,sexting,sex tape,shrinkage,shower sex,skinny dipping,spanking,strip poker,stripper,sugar daddy,swingers,threesome,tinder,underboob,vasectomy,viagra,vibrator,walk of shame,wedgie,wet dream,wet t-shirt,whipped cream".split(","),
  imposter: {
    "In the bedroom": ["Handcuffs", "Blindfold", "Vibrator", "Lube", "Condom", "Whipped cream", "Mirror on the ceiling", "Lingerie", "Massage oil", "Feather", "Silk sheets", "Candle wax"],
    "Place to hook up": ["Back seat", "Hot tub", "Airplane bathroom", "Office", "Beach", "Tent", "Shower", "Kitchen counter", "Elevator", "Movie theatre", "Golf course", "Parents' house"],
    "Bad idea": ["Texting your ex", "Tequila shots", "Sleeping with a coworker", "Skinny dipping", "Sending nudes", "Naming the baby drunk", "Getting back together", "Sex on a trampoline", "Strip poker", "A couples' threesome", "Drunk tattoo", "Dating your roommate"],
    "Night out": ["Strip club", "Bachelor party", "Bachelorette party", "Dive bar", "Casino", "Karaoke", "Lap dance", "Walk of shame", "One night stand", "Bottle service", "Wet t-shirt contest", "Mechanical bull"],
    "In the sheets": ["Spooning", "Dirty talk", "Foreplay", "Quickie", "Spanking", "Threesome", "Roleplay", "Doggy style", "Shower sex", "Massage", "Making out", "Striptease"]
  },
  likely: [
    "have a secret OnlyFans", "get caught having sex in public", "hook up with their ex tonight", "join the mile high club", "own the most sex toys", "send a nude to the wrong person",
    "have a threesome and make it awkward", "fall asleep during sex", "get kicked out of a strip club", "marry someone for money", "fake an orgasm and get caught", "have the weirdest kink",
    "say the wrong name in bed", "have a sugar daddy", "wake up in a stranger's bed", "cry after sex", "read the terms and conditions of a sex toy", "break a bed", "flirt their way out of a ticket",
    "date two people with the same name at once", "get a regrettable tattoo of a lover's name", "skinny dip first", "have the highest body count", "have the wildest browser history", "be a great stripper",
    "be a terrible stripper", "make a sex playlist and take it way too seriously", "get walked in on", "try something they saw in a video and pull a muscle", "slide into a celebrity's DMs",
    "have hooked up with someone's sibling", "bring a one-night stand to brunch", "go to a nude beach and stay all day", "turn an innocent sentence dirty", "write erotic fan fiction"
  ],
  hive: [
    "A place people have sex that isn't a bed", "A word for penis", "A word for boobs", "Something you'd find in a sex shop", "A turn-off", "A turn-on", "An excuse not to have sex", "A food people use in bed",
    "A sex position", "Something you do after sex", "A reason to swipe left", "A drink that leads to bad decisions", "A stripper name", "Something that shouldn't vibrate but does", "A job that's hotter in porn than real life",
    "Something you hide when your parents visit", "A bad place to get a hickey", "The sexiest accent", "Something people lie about on dating apps", "A song for a lap dance", "A body part people love to have kissed",
    "Something people do on a walk of shame", "A pet name that gives everyone the ick", "Something you'd wear for roleplay", "A word for having sex", "Something you should never say on a first date",
    "The best time of day for sex", "A sexy vegetable", "A thing people regret when they sober up", "A word for masturbating"
  ],
  ball: [
    ["What year did the first issue of Playboy come out?", 1953, ""], ["What year was Viagra approved in the US?", 1998, ""], ["What year did the US approve the birth control pill?", 1960, ""],
    ["What year did the bikini make its debut?", 1946, ""], ["What year did Pornhub launch?", 2007, ""], ["What year did OnlyFans launch?", 2016, ""], ["What year did Tinder launch?", 2012, ""],
    ["What year did Grindr launch?", 2009, ""], ["What year did Fifty Shades of Grey first come out?", 2011, ""], ["What year did Magic Mike hit theatres?", 2012, ""], ["What year did Sex and the City premiere?", 1998, ""],
    ["What year did same-sex marriage become legal across Canada?", 2005, ""], ["How many hours did the world record longest kiss last?", 58, "hours"], ["What is 69 times 69?", 4761, ""],
    ["How many days can sperm survive inside the body, at most?", 5, "days"], ["How many months is an elephant pregnant?", 22, "months"],
    ["What's the average erect penis length, in centimetres (big 2015 study)?", 13, "cm"], ["A barnacle's penis can be up to how many times its body length?", 8, "times"], ["What year did Dirty Dancing come out?", 1987, ""],
    ["What year did Basic Instinct come out?", 1992, ""]
  ],
  trivia: `
Bedroom|What does the "S" in "S&M" stand for?|Sadism|Seduction|Submission|Spanking
Bedroom|What are Ben Wa balls used for?|Pelvic floor exercise|Juggling|Foot massage|Bath scent
Bedroom|What does "FWB" mean?|Friends with benefits|Fun without boundaries|Free weekend booking|Flirt with boss
Bedroom|What kind of lube can damage latex condoms?|Oil-based|Water-based|Silicone-based|None of them
Bedroom|What is the fear of being naked called?|Gymnophobia|Nudaphobia|Exophobia|Barephobia
Bedroom|What is a merkin?|A pubic wig|A nipple cover|A corset|A sex swing
Bedroom|What does "pegging" need?|A strap-on|A clothesline|A blindfold|A tent
Bodies|Which organ exists purely for pleasure?|Clitoris|Prostate|Appendix|Uvula
Bodies|What is the medical word for a "morning wood"?|Nocturnal penile tumescence|Dawn priapism|Matinal rigidity|Circadian erectosis
Bodies|What is an erection that won't go away called?|Priapism|Tumescism|Hypertonia|Erectosis
Bodies|Which chemical gets nicknamed the cuddle hormone?|Oxytocin|Adrenaline|Insulin|Melatonin
Bodies|What does a vasectomy cut?|Vas deferens|Urethra|Prostate|Scrotum
Bodies|What does the areola surround?|Nipple|Belly button|Eye|Anus
History|Which Greek god gave us the word "erotic"?|Eros|Apollo|Hermes|Ares
History|Which Roman city is famous for its preserved brothel art?|Pompeii|Milan|Verona|Naples
History|Which country did the Kama Sutra come from?|India|China|Persia|Japan
History|Who founded Playboy?|Hugh Hefner|Larry Flynt|Bob Guccione|Howard Stern
History|What was the 1969 festival famous for free love and mud?|Woodstock|Altamont|Coachella|Isle of Wight
Movies|What does Jim have sex with in American Pie?|A pie|A cake|A melon|A donut
Movies|What film has the famous pottery wheel scene?|Ghost|Dirty Dancing|Titanic|The Notebook
Movies|What does Christian Grey make Ana sign?|A contract|A cheque|A prenup|A waiver
Movies|What job does Mike have by day in Magic Mike?|Roofer|Chef|Trainer|Bartender
Movies|What does Sally fake in the diner in When Harry Met Sally?|An orgasm|A heart attack|A phone call|A breakup
Movies|Which film stars Mark Wahlberg as a porn star?|Boogie Nights|The Fighter|Ted|Fear
Animals|Which animals are known for having sex to keep the peace?|Bonobos|Lions|Wolves|Beavers
Animals|Which insect sometimes bites her mate's head off?|Praying mantis|Ladybug|Dragonfly|Butterfly
Animals|Which bird has a corkscrew-shaped penis?|Duck|Eagle|Penguin|Parrot
Drinks|What's in a classic Sex on the Beach?|Vodka and peach schnapps|Rum and coconut|Gin and lime|Tequila and cherry
Drinks|Which shot is topped with whipped cream and taken with no hands?|Blowjob|Kamikaze|Jägerbomb|Lemon drop
Drinks|What is a Slippery Nipple made with?|Sambuca and Irish cream|Vodka and lime|Rum and cola|Whisky and ginger
Slang|What do you call someone dating a much younger man?|Cougar|Lynx|Panther|Fox
Slang|What does "Netflix and chill" really mean?|Hooking up|Watching a movie|Eating snacks|Falling asleep
Slang|What is a "unicorn" to a couple?|A third who joins them|A sex toy|A virgin|An ex
Slang|What does the eggplant emoji usually mean?|A penis|Dinner|A bruise|Money
`.trim().split('\n').map(l => l.split('|')),
  never: [
    "had sex outdoors", "had a threesome", "sent a nude", "sent a nude to the wrong person", "faked an orgasm", "been walked in on", "hooked up with a friend's ex", "slept with a coworker",
    "used food in bed", "been handcuffed for fun", "had sex in a car", "forgotten someone's name after sleeping with them", "called someone the wrong name in bed", "been to a strip club", "got a lap dance",
    "skinny dipped", "had a one-night stand", "joined the mile high club", "watched porn with someone else", "bought a sex toy", "had one confiscated or found", "ghosted someone after sex", "hooked up with two people in one day",
    "had sex at a party", "filmed myself", "had sex at someone's parents' house", "broken furniture during sex", "had a friend with benefits", "tried roleplay", "kissed someone in this room", "had a dirty dream about someone in this room",
    "had phone sex", "lied about my body count", "laughed during sex", "fallen asleep during sex", "hooked up with someone I met that day", "read someone else's dirty texts", "gone commando to work"
  ],
  forehead: {
    "Act it out (sorry)": ["Lap dance", "Walk of shame", "Putting on a condom", "Spanking", "Faking an orgasm", "Pole dancing", "Taking a nude", "Skinny dipping", "Getting caught", "Motorboat", "Dirty talk", "Bra that won't unhook", "Sex on a trampoline", "Doggy style", "Dominatrix", "Whipped cream", "Quickie", "Drunk texting your ex", "Shower sex", "Strip poker", "Back seat of a car", "Bikini wax", "Morning wood", "Twerking"],
    "Sex shop": ["Vibrator", "Dildo", "Fuzzy handcuffs", "Lube", "Blindfold", "Whip", "Nipple clamps", "Edible underwear", "Strap-on", "Butt plug", "Sex swing", "Massage oil", "Feather tickler", "Leather pants", "Ball gag", "Flavoured condoms", "Inflatable doll", "French maid outfit", "Dirty dice", "Crotchless panties", "Riding crop", "Penis straw"],
    "Dirty slang": ["Booty call", "Cougar", "Sugar daddy", "Friends with benefits", "Blue balls", "Side piece", "Wingman", "Thirst trap", "Milf", "Netflix and chill", "One night stand", "Third base", "Beer goggles", "Cuffing season", "Body count", "Dad bod", "Sexting", "Hickey", "Wet dream", "Camel toe", "Mile high club", "Ghosting"]
  },
  bomb: ["Words for penis", "Words for boobs", "Places to have sex", "Sex positions", "Things in a sex shop", "Turn-offs", "Reasons to dump someone", "Things you say in bed", "Pet names", "Stripper names", "Words for sex", "Things people lie about on dating apps", "Bad places for a hickey", "Things you do on a first date", "Things that are hard", "Things that are wet", "Things that vibrate", "Excuses to leave after sex", "Songs to have sex to", "Foods that look dirty", "Things you'd hide from your mom", "Celebrity crushes", "Things you put in your mouth", "Jobs people roleplay", "Things that go in and out", "Words for masturbating", "Drinks that end in regret", "Dirty-sounding sports terms", "Things you unzip", "Things better with the lights off"],
  fakes: ["PULL OUT!", "NOT YET, BABY", "TOO SOON", "EDGING…"]
};
CONTENT.fakes = ['ORANGE', 'BLUE', 'BANG?', 'NOT YET'];

DARK.mafia = ["{n} was found handcuffed to the bed. Not in the fun way.", "{n} followed a stranger home from the strip club. Bad call.", "{n} died doing what they loved: someone else's spouse.", "{n} forgot the safe word.", "{n} was found in the hot tub wearing only a cowboy hat.", "{n} answered a booty call from the wrong number.", "{n} slipped on the lube. It was no accident.", "{n} was taken out mid walk of shame.", "{n} was crushed by a collapsing sex swing. Someone loosened the bolts.", "{n} went out with a bang."];
