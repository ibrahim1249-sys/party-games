// All the words, prompts and questions. Edit freely: add a line, save, done.
const CONTENT = {
  // [sentence with ____, true answer, other accepted spellings...]
  bluff: [
    ["The national animal of Scotland is the ____.", "unicorn"],
    ["A group of flamingos is called a ____.", "flamboyance"],
    ["Bubble wrap was originally invented to be ____.", "wallpaper"],
    ["Wombat poop is shaped like ____.", "cubes", "cube", "a cube", "squares", "square"],
    ["In 1923, jockey Frank Hayes won a horse race even though he was ____.", "dead", "deceased"],
    ["In 1386, a French court put a ____ on trial for murder.", "pig"],
    ["The dot on top of a lowercase i is called a ____.", "tittle"],
    ["When Nintendo started in 1889, it made ____.", "playing cards", "cards"],
    ["In 1932, Australia sent soldiers with machine guns to fight ____.", "emus", "emu"],
    ["Fred Baur, who designed the Pringles can, had some of his ashes buried in ____.", "a Pringles can", "pringles"],
    ["One of the first things ever sold on eBay was a broken ____.", "laser pointer"],
    ["The first grocery item ever scanned by barcode was a pack of ____.", "chewing gum", "gum"],
    ["Sea otters often float together while they sleep by holding ____.", "hands", "paws"],
    ["Botanically, bananas are berries but ____ are not.", "strawberries", "strawberry"],
    ["In the 1830s, tomato ketchup was sold as ____.", "medicine"],
    ["Cap'n Crunch's first name is ____.", "Horatio"],
    ["In Switzerland, it's against the rules to own just one ____.", "guinea pig"],
    ["Until 1948, you could win an Olympic medal for ____.", "town planning"],
    ["Barbie's full name is Barbara Millicent ____.", "Roberts"],
    ["Since the 1950s, Alberta has prided itself on having basically no ____.", "rats", "rat"],
    ["Vegreville, Alberta is home to a gigantic ____.", "Easter egg", "egg", "pysanka"],
    ["Torrington, Alberta has a museum full of stuffed ____ dressed up as townspeople.", "gophers", "gopher"],
    ["Glendon, Alberta put up a giant statue of a ____.", "perogy", "pierogi", "perogie", "pierogy"],
    ["In the 1940s, a Colorado chicken named Mike lived 18 months without his ____.", "head"],
    ["In 1919, a huge wave of ____ flooded the streets of Boston.", "molasses"],
    ["In 1965, an astronaut smuggled a ____ onto a NASA spacecraft.", "corned beef sandwich", "sandwich"],
    ["From 1900 to 1920, ____ was an Olympic sport.", "tug of war", "tug-of-war"],
    ["Lobsters pee out of their ____.", "faces", "face"],
    ["Butterflies taste with their ____.", "feet", "foot"],
    ["Research found cows are calmer when they're with their ____.", "best friend", "best friends", "friend", "friends"],
    ["Male gentoo penguins win over a mate by giving her ____.", "a pebble", "pebbles", "pebble", "rock", "rocks"],
    ["For almost 20 years, the honorary mayor of Talkeetna, Alaska was a ____.", "cat"],
    ["In 1975, Gary Dahl got rich selling ____ as pets.", "rocks", "rock"],
    ["Play-Doh was first made for cleaning ____.", "wallpaper"],
    ["Before rubber erasers, people rubbed out pencil marks with ____.", "bread"],
    ["Norway's King's Guard has a knighted ____ named Sir Nils Olav.", "penguin"],
    ["A group of owls is called a ____.", "parliament"],
    ["A group of porcupines is called a ____.", "prickle"],
    ["A group of ferrets is called a ____.", "business"],
    ["The two Ms in M&M's stand for Mars and ____.", "Murrie"],
    ["On the Moon in 1971, Alan Shepard hit two ____.", "golf balls", "golf ball"],
    ["Vulcan, Alberta built a tourist landmark shaped like a ____.", "starship", "spaceship", "enterprise", "star trek ship"]
  ],
  punch: [
    "The worst thing to hear from your dentist mid-appointment",
    "A terrible name for a baby",
    "What the dog is really thinking during a video call",
    "The real reason the dinosaurs died out",
    "A rejected Olympic event",
    "The worst thing to say on a first date",
    "A bad slogan for a budget airline",
    "What aliens would complain about in their review of Earth",
    "The least comforting thing a pilot could announce",
    "A new law that would make life 10% more annoying",
    "Something you should never yell in a hot tub",
    "The title of your friend's unauthorized biography",
    "A terrible place to propose",
    "The worst superpower to be stuck with",
    "What's actually in the group chat's search history",
    "The most suspicious thing to buy with only duct tape",
    "A horrible flavour of potato chip",
    "The first thing you'd do as mayor of this town",
    "What Santa says when he stubs his toe",
    "An honest name for the gym",
    "The worst theme for a wedding",
    "A sign you've been camping too long",
    "Something a ghost would find annoying about living people",
    "The last text you want to get from your boss",
    "A weird thing to be extremely competitive about",
    "The worst thing to find in a rental car",
    "How to politely get someone to leave your house",
    "A rejected name for a hockey team",
    "The secret ingredient in Grandma's casserole",
    "What the cat does as soon as you leave",
    "A terrible opening line for a eulogy",
    "The worst thing to have as your ringtone in a meeting",
    "An unhelpful tip in a survival guide",
    "What your truck would say if it could talk",
    "A product that should never come in a family size",
    "The real reason Canadians say sorry",
    "A bad thing to bring to a potluck",
    "The most disappointing thing to find in a treasure chest",
    "What the moose was doing on the highway",
    "A fortune cookie message that would ruin your night"
  ],
  sketch: ("airplane,anchor,avocado,backpack,bagpipes,banana,barbecue,bathtub,beaver,beehive,birthday cake,blender,boomerang,bowling,bridge,broccoli,bulldozer,bunk bed,burrito,cactus,campfire,candle,canoe,castle,chainsaw,cheese,chess,chicken nugget,chimney,cowboy,crab,crane,crocodile,dentist,diving board,dragon,drone,drum kit,earthquake,elevator,escalator,excavator,fire truck,fishing,flamingo,fondue,fridge,garden gnome,ghost,giraffe,glue,golf cart,guitar,gym,hammock,hamster,handcuffs,helicopter,hiccups,hockey,hot dog,hot tub,hourglass,igloo,jellyfish,karaoke,kite,ladder,lasagna,lawn mower,lighthouse,limousine,llama,magnet,mailbox,mermaid,microwave,moose,mosquito,moustache,mummy,ninja,octopus,outhouse,parachute,peacock,penguin,photobomb,piano,pickle,pillow fight,pineapple,pirate,pizza,popcorn,porcupine,poutine,pretzel,quicksand,raccoon,rainbow,robot,roller coaster,sandcastle,saxophone,scarecrow,selfie,shark,skateboard,skeleton,sleepwalking,snail,snowman,spaghetti,squirrel,submarine,sunburn,surfing,sushi,swing,telescope,tent,toaster,toilet paper,tornado,tractor,traffic jam,trampoline,treehouse,trophy,tug of war,turtle,umbrella,vampire,vending machine,volcano,waffle,waterfall,wheelbarrow,windmill,wizard,yoga,zipper,zombie").split(","),
  imposter: {
    "Food": ["Pizza", "Sushi", "Pancakes", "Tacos", "Poutine", "Lasagna", "Popcorn", "Hot dog", "Ice cream", "Nachos", "Donut", "Ramen"],
    "Place": ["Airport", "Beach", "Casino", "Dentist", "Gym", "Library", "Movie theatre", "Costco", "Campground", "Hospital", "Zoo", "Ski hill"],
    "Animal": ["Penguin", "Moose", "Shark", "Giraffe", "Raccoon", "Octopus", "Horse", "Bat", "Beaver", "Crocodile", "Owl", "Kangaroo"],
    "Job": ["Firefighter", "Surveyor", "Chef", "Pilot", "Teacher", "Plumber", "Magician", "Lifeguard", "Barber", "Farmer", "Judge", "Bartender"],
    "Household object": ["Toaster", "Shower", "Couch", "Vacuum", "Mirror", "Fridge", "Candle", "Blender", "Pillow", "Doorbell", "Ladder", "Umbrella"],
    "Sport or activity": ["Hockey", "Golf", "Bowling", "Skiing", "Yoga", "Fishing", "Boxing", "Karaoke", "Surfing", "Camping", "Poker", "Skydiving"],
    "Thing with wheels": ["Tractor", "Skateboard", "Shopping cart", "Ambulance", "Bicycle", "Limousine", "Zamboni", "School bus", "Wheelbarrow", "Motorcycle", "Golf cart", "Train"],
    "Occasion": ["Wedding", "Birthday", "Halloween", "Christmas", "New Year's Eve", "Graduation", "First date", "Job interview", "Road trip", "Funeral", "House party", "Thanksgiving"]
  },
  likely: [
    "survive the longest in a zombie apocalypse", "get lost with GPS on", "accidentally join a cult",
    "become famous for something embarrassing", "cry at a commercial", "eat something off the floor",
    "talk their way out of a speeding ticket", "fall asleep at their own party", "adopt twelve cats",
    "win a reality show", "get kicked out of a museum", "send a text to the wrong person",
    "spend their whole paycheque in a day", "laugh at the worst possible moment", "befriend a raccoon",
    "forget their own birthday", "show up two hours late with snacks", "start a fight over a board game",
    "believe a completely made-up fact", "become a millionaire and tell nobody", "wear shorts in January",
    "get stuck in a dog door", "argue with a self-checkout", "go viral by accident",
    "survive on gas station food for a month", "ghost their own group chat", "talk to plants",
    "lose their phone while holding it", "become mayor of a tiny town", "get banned from a buffet",
    "cheat at a card game", "move across the world on a whim", "injure themselves in a harmless way",
    "say 'I'm five minutes away' from their bed", "be secretly a spy", "sing the wrong lyrics with full confidence",
    "bring a spreadsheet to a vacation", "wrestle a goose", "start a business nobody asked for",
    "read the whole terms and conditions"
  ],
  hive: [
    "A pizza topping", "Something you'd grab in a house fire", "A reason to be late for work", "A Canadian city",
    "Something in every junk drawer", "A movie everyone has seen", "An animal you wouldn't want to fight",
    "Something you do when nobody is home", "A sport that's boring to watch", "A smell everyone loves",
    "Something people lie about", "A song that always comes on at weddings", "A fast food chain", "The best day of the week",
    "Something cold", "A kitchen appliance", "A superhero", "Something you find at the beach", "A bad gift",
    "A breakfast food", "Something you'd bring camping", "A colour for a sports car", "A famous landmark",
    "Something that's always sticky", "A board game", "A vegetable kids hate", "Something you shouldn't microwave",
    "A Halloween costume", "A word for being drunk", "A dog breed", "Something in a dentist's office",
    "A thing people collect", "A drink you order at a bar", "Something with a long lineup", "A chore nobody likes",
    "A country you'd love to visit", "Something you lose all the time", "A type of cheese", "A school subject", "Something round"
  ],
  // [question, answer, unit]
  ball: [
    ["How many bones are in an adult human body?", 206, "bones"], ["How many keys are on a standard piano?", 88, "keys"],
    ["How tall is the Eiffel Tower, in metres, antenna included?", 330, "m"], ["How tall is the CN Tower, in metres?", 553, "m"],
    ["How tall is Mount Everest, in metres?", 8849, "m"], ["How many dimples does a typical golf ball have?", 336, "dimples"],
    ["How many member countries are in the United Nations?", 193, "countries"], ["On average, how far away is the Moon, in kilometres?", 384400, "km"],
    ["How fast is sound in room-temperature air, in metres per second?", 343, "m/s"], ["How tall is the Calgary Tower, in metres?", 191, "m"],
    ["How long is a marathon, in metres?", 42195, "m"], ["Counting every size of square, how many squares are on a chessboard?", 204, "squares"],
    ["What year did the Titanic sink?", 1912, ""], ["What year did the first iPhone go on sale?", 2007, ""],
    ["What year was the Rubik's Cube invented?", 1974, ""], ["How many dots are on a pair of dice?", 42, "dots"],
    ["How many Earth days does Venus take to go around the Sun?", 225, "days"], ["How many seconds does sunlight take to reach Earth?", 499, "seconds"],
    ["What's the official length of the Great Wall of China, in kilometres?", 21196, "km"], ["How many floors does the Empire State Building have?", 102, "floors"],
    ["How many ways can you combine six 2x4 LEGO bricks?", 915103765, "ways"], ["How tall is the Burj Khalifa, in metres?", 828, "m"],
    ["How many NHL regular season goals did Wayne Gretzky score?", 894, "goals"], ["How many minutes are in a week?", 10080, "minutes"],
    ["How many seconds are in a day?", 86400, "seconds"], ["How long is an NHL rink, in feet?", 200, "ft"],
    ["How deep is the deepest part of the ocean, in metres (roughly)?", 10935, "m"], ["What year did Canada adopt the maple leaf flag?", 1965, ""],
    ["How many countries are in Africa?", 54, "countries"], ["What year did Super Mario Bros. come out?", 1985, ""],
    ["How long is the Golden Gate Bridge, in metres?", 2737, "m"], ["How many dollars does each player start with in Monopoly?", 1500, "dollars"],
    ["How many tiles are in an English Scrabble set?", 100, "tiles"], ["In Scrabble, how many points is QUIZ worth with no bonuses?", 22, "points"]
  ],
  forehead: {
    "Act it out": ["Changing a diaper", "Parallel parking", "Walking a huge dog", "Eating spaghetti", "Stuck in an elevator", "Shovelling snow", "Taking a selfie", "Riding a bull", "Brushing teeth", "Assembling furniture", "Sneaking in late", "Fighting a goose", "Milking a cow", "Bowling a strike", "Being a mime", "Karaoke", "Putting up a tent", "Skydiving", "Stepping on LEGO", "Making pizza", "Losing at poker", "Backing up a trailer", "Arm wrestling", "Sunburn", "Walking on ice", "Ordering at a drive-thru"],
    "Animals": ["Moose", "Penguin", "Sloth", "Kangaroo", "Octopus", "Flamingo", "Gorilla", "T. rex", "Crab", "Cobra", "Beaver", "Porcupine", "Seagull", "Elephant", "Chihuahua", "Owl", "Shark", "Giraffe", "Goat", "Raccoon", "Turtle", "Peacock", "Bat", "Horse", "Skunk", "Hippo", "Jellyfish", "Meerkat"],
    "Food": ["Poutine", "Sushi", "Burrito", "Popcorn", "Pancakes", "Lobster", "Cotton candy", "Garlic bread", "Pickle", "Fondue", "Ramen", "Avocado", "Hot wings", "Watermelon", "Nachos", "Cheesecake", "Oyster", "Corn dog", "Bubble tea", "Butter chicken", "Perogies", "Nanaimo bar", "Pineapple", "Grilled cheese", "Dim sum", "Ketchup chips"],
    "Very Canadian": ["Zamboni", "Toque", "Double-double", "Caesar", "Loonie", "Maple syrup", "Hockey fight", "Canada goose", "Mountie", "Chinook", "Beaver tail", "Stampede", "Snow tires", "Canadian Tire money", "Lake Louise", "Two-four", "Ketchup chips", "Block heater", "Curling", "Northern lights", "Black ice", "Milk in bags", "Moose", "Igloo", "Boxing Day", "Kraft Dinner"],
    "Around the house": ["Toaster", "Plunger", "Remote control", "Smoke alarm", "Laundry basket", "Garage door", "Couch", "Doorbell", "Vacuum", "Bunk bed", "Lawn mower", "Shower curtain", "Dishwasher", "Junk drawer", "Phone charger", "Houseplant", "Ceiling fan", "Air fryer", "Tape measure", "Alarm clock", "Ladder", "Bean bag chair", "Fire extinguisher", "Mouse trap"]
  },
  bomb: ["Pizza toppings", "Things in a toolbox", "Dog breeds", "Reasons to cancel plans", "Car brands", "Things that are yellow", "Countries in Europe", "Things at a wedding", "Cereal brands", "Animals with horns", "Things you plug in", "Excuses for being late", "Board games", "Things in a purse", "Winter activities", "Fruits", "Halloween costumes", "Things that fly", "Candy", "Things you say to a baby", "Sports with a ball", "Things in a bathroom", "Cartoon characters", "Things that smell bad", "Canadian cities", "Breakfast foods", "Things with wheels", "Superpowers", "Things you do at the lake", "Musical instruments", "Things made of wood", "Cocktails", "Things in space", "Movie villains", "Ice cream flavours", "Things you shouldn't lick", "Ocean animals", "Things on a farm", "Words that rhyme with 'cat'", "Things people yell at the TV"]
};

// category | question | right answer | wrong | wrong | wrong
CONTENT.trivia = `
Geography|What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
Geography|Which country has the longest coastline?|Canada|Russia|Indonesia|Australia
Geography|What is the smallest country in the world?|Vatican City|Monaco|San Marino|Malta
Geography|Which river runs through Paris?|Seine|Rhône|Thames|Danube
Geography|What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Queenstown
Geography|Which country is Machu Picchu in?|Peru|Bolivia|Chile|Ecuador
Geography|What is the largest hot desert on Earth?|Sahara|Gobi|Kalahari|Mojave
Geography|Which city was once called Constantinople?|Istanbul|Athens|Cairo|Rome
Geography|Which US state is the largest by area?|Alaska|Texas|California|Montana
Canada|Which province is the only officially bilingual one?|New Brunswick|Quebec|Ontario|Manitoba
Canada|What bird is on the Canadian one-dollar coin?|Loon|Goose|Heron|Puffin
Canada|What is the capital of Alberta?|Edmonton|Calgary|Red Deer|Lethbridge
Canada|Which city hosted the 1988 Winter Olympics?|Calgary|Vancouver|Montreal|Toronto
Canada|What is the highest mountain in Canada?|Mount Logan|Mount Robson|Mount Columbia|Mount Temple
Canada|Which territory was created in 1999?|Nunavut|Yukon|Northwest Territories|Labrador
Canada|What animal is on the Canadian nickel?|Beaver|Caribou|Moose|Polar bear
Science|What is the chemical symbol for gold?|Au|Ag|Go|Gd
Science|Which planet has the shortest day?|Jupiter|Mercury|Earth|Saturn
Science|What gas do plants take in to make food?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
Science|What is the hardest natural material?|Diamond|Quartz|Steel|Topaz
Science|How many hearts does an octopus have?|3|1|2|8
Science|What is the largest organ of the human body?|Skin|Liver|Lungs|Brain
Science|Which planet is the hottest?|Venus|Mercury|Mars|Jupiter
Science|What part of the cell is called its powerhouse?|Mitochondria|Nucleus|Ribosome|Membrane
Science|Which metal is liquid at room temperature?|Mercury|Lead|Tin|Zinc
Science|What does DNA carry?|Genetic information|Oxygen|Electricity|Vitamins
Animals|What is the fastest land animal?|Cheetah|Lion|Pronghorn|Greyhound
Animals|What is a baby kangaroo called?|Joey|Kit|Cub|Pup
Animals|Which mammal can truly fly?|Bat|Flying squirrel|Sugar glider|Colugo
Animals|What is the largest animal ever known to live?|Blue whale|African elephant|Megalodon|T. rex
Animals|How many legs does a spider have?|8|6|10|12
Animals|What do you call a group of crows?|A murder|A gang|A shadow|A riot
Animals|Which bird lays the largest eggs?|Ostrich|Emu|Albatross|Condor
History|Which year did the Berlin Wall fall?|1989|1987|1991|1985
History|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn
History|Which ancient wonder is still standing?|Great Pyramid of Giza|Colossus of Rhodes|Hanging Gardens|Lighthouse of Alexandria
History|Which ship brought the Pilgrims to America in 1620?|Mayflower|Santa Maria|Beagle|Endeavour
History|In which country did the Olympics begin?|Greece|Italy|Egypt|Turkey
History|Which year did the Second World War end?|1945|1944|1946|1943
Movies|Which movie won 11 Oscars in 1998?|Titanic|Good Will Hunting|Gladiator|Braveheart
Movies|What pill does Neo take in The Matrix?|Red|Blue|Green|White
Movies|What kind of fish is Nemo?|Clownfish|Goldfish|Angelfish|Pufferfish
Movies|Who directed Jurassic Park?|Steven Spielberg|James Cameron|George Lucas|Ridley Scott
Movies|What is the name of the hobbit played by Elijah Wood?|Frodo|Samwise|Pippin|Bilbo
Movies|Which country is home to the real Hobbiton movie set?|New Zealand|Ireland|Scotland|Iceland
TV|What is the name of the coffee shop in Friends?|Central Perk|Monk's Café|MacLaren's|Café Nervosa
TV|What does Walter White teach in Breaking Bad?|Chemistry|Biology|Physics|Math
TV|Which paper company does The Office follow?|Dunder Mifflin|Wernham Hogg|Initech|Prestige Paper
TV|What town do The Simpsons live in?|Springfield|Shelbyville|Quahog|South Park
Music|Which band recorded Bohemian Rhapsody?|Queen|The Beatles|Led Zeppelin|Pink Floyd
Music|How many strings does a standard guitar have?|6|4|5|7
Music|Which rapper's real name is Marshall Mathers?|Eminem|50 Cent|Macklemore|Jay-Z
Music|Which city are The Beatles from?|Liverpool|London|Manchester|Birmingham
Music|Which Canadian artist released the album Views?|Drake|The Weeknd|Justin Bieber|Shawn Mendes
Sports|How many players per team are on the ice in full-strength hockey, goalie included?|6|5|7|8
Sports|Which country has won the most men's soccer World Cups?|Brazil|Germany|Italy|Argentina
Sports|How many points is a touchdown worth before the convert?|6|7|3|5
Sports|What is one under par on a golf hole called?|Birdie|Bogey|Eagle|Albatross
Sports|What country did basketball inventor James Naismith come from?|Canada|United States|England|Scotland
Sports|In bowling, what are three strikes in a row called?|Turkey|Hat trick|Eagle|Triple crown
Sports|Which grand slam tennis tournament is played on grass?|Wimbledon|US Open|French Open|Australian Open
Sports|How many rings are on the Olympic flag?|5|4|6|7
Food|What is the main ingredient in guacamole?|Avocado|Tomato|Cucumber|Peas
Food|Which nut is used to make marzipan?|Almond|Walnut|Cashew|Pistachio
Food|Which country did Hawaiian pizza come from?|Canada|United States|Italy|Australia
Food|What is tofu made from?|Soybeans|Rice|Chickpeas|Milk
Food|Which spice is usually the most expensive by weight?|Saffron|Vanilla|Cardamom|Cinnamon
Food|What pasta's name means "little worms"?|Vermicelli|Linguine|Penne|Farfalle
Games|What is the best-selling video game of all time?|Minecraft|Tetris|Wii Sports|Grand Theft Auto V
Games|What is the name of the princess Mario usually rescues?|Peach|Daisy|Zelda|Rosalina
Games|Which chess piece only moves diagonally?|Bishop|Rook|Knight|Queen
Games|Inky, Blinky, Pinky and who are the ghosts in Pac-Man?|Clyde|Casper|Stinky|Winky
Games|In Monopoly, what colour is Boardwalk?|Dark blue|Green|Red|Yellow
Everyday|How many sides does a stop sign have?|8|6|7|10
Everyday|What does "www" stand for?|World Wide Web|World Web Wire|Wide World Web|Web Wide World
Everyday|Which zodiac sign is the crab?|Cancer|Scorpio|Pisces|Leo
Everyday|What colour do you get by mixing blue and yellow paint?|Green|Purple|Orange|Brown
Everyday|How many cards are in a standard deck, without jokers?|52|50|54|48
Everyday|What does a barometer measure?|Air pressure|Humidity|Wind speed|Rainfall
`.trim().split('\n').map(l => l.split('|'));

// Mafia: how the victim is announced. {n} is their name.
CONTENT.mafia = ["{n} was found face down in the poutine.", "{n} went out for snacks and never came back.", "{n} was flattened by a runaway Zamboni.", "{n} lost an argument with a moose. The moose had help.", "{n} took a very long nap at the bottom of the lake.", "{n} opened the wrong door at the wrong time.", "All they found of {n} was one flip-flop.", "{n} was last seen getting into a trunk.", "{n} was done in by a suspiciously heavy fruitcake.", "{n} knew too much. Now {n} knows nothing."];
