// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Kids TV: a guide to kids' TV shows from the 1990s and around then.
// Copyright (C) 2026 carol. The shows belong to their makers: this guide holds
// only their names, short descriptions and quiz questions written for this app,
// and links that search for places to watch them legally.
"use strict";

var CHANNELS = [
  { id: "nick", name: "Nickelodeon and Nick Jr." },
  { id: "cn", name: "Cartoon Network" },
  { id: "pbs", name: "PBS Kids" },
  { id: "disney", name: "Disney" },
  { id: "saturday", name: "Saturday Morning and More" },
  { id: "world", name: "Preschool Around the World" },
  { id: "faith", name: "Faith and Values" }
];

// [id, name, channel, year, what it is, description, quiz]
// A quiz line: question | right answer | wrong | wrong | wrong
var SHOW_ROWS = [
  // Nickelodeon and Nick Jr.
  ["doug", "Doug", "nick", 1991, "Cartoon", "Doug Funnie, a shy boy who writes in his journal, finds his way in his new town of Bluffington.",
    ["What does Doug write in every day? | His journal | A comic book | A newspaper | Letters to his grandma",
     "What is the name of Doug's dog? | Porkchop | Bud | Rex | Spot",
     "Who does Doug have a crush on? | Patti Mayonnaise | Judy Funnie | Connie Benge | Beebe Bluff"]],
  ["rugrats", "Rugrats", "nick", 1991, "Cartoon", "Brave baby Tommy Pickles leads his baby friends on big adventures around the house, while the grown-ups never notice.",
    ["What does Tommy keep in his diaper? | A toy screwdriver | A cookie | A crayon | A toy car",
     "Who is Tommy's bossy older cousin? | Angelica | Susie | Lil | Kimi",
     "What are the twins called? | Phil and Lil | Chuckie and Dil | Tommy and Dil | Kimi and Chuckie"]],
  ["rocko", "Rocko's Modern Life", "nick", 1993, "Cartoon", "Rocko, a wallaby from Australia, tries to get through ordinary life in O-Town with his friends Heffer and Filburt.",
    ["What kind of animal is Rocko? | A wallaby | A kangaroo | A koala | A dog",
     "What is the name of Rocko's dog? | Spunky | Rex | Buster | Spot",
     "What town does Rocko live in? | O-Town | Bluffington | Townsville | Elwood City"]],
  ["realmonsters", "Aaahh!!! Real Monsters", "nick", 1994, "Cartoon", "Three young monsters, Ickis, Oblina and Krumm, go to a monster school under a city dump to learn how to scare people.",
    ["Where is the monsters' school? | Under a garbage dump | In a castle | On the moon | In a forest",
     "Which monster carries his eyeballs in his hands? | Krumm | Ickis | Oblina | The Gromble",
     "What are the young monsters learning to do? | Scare people | Bake cakes | Fly planes | Play music"]],
  ["heyarnold", "Hey Arnold!", "nick", 1996, "Cartoon", "Arnold, a kind fourth grader, lives with his grandparents in a city boarding house and helps his friends with their problems.",
    ["Who secretly loves Arnold? | Helga | Phoebe | Lila | Rhonda",
     "Who is Arnold's best friend? | Gerald | Harold | Stinky | Eugene",
     "Who does Arnold live with? | His grandparents | His aunt | His big brother | A foster family"]],
  ["angrybeavers", "The Angry Beavers", "nick", 1997, "Cartoon", "Beaver brothers Norbert and Daggett leave their parents' home and share a dam of their own.",
    ["What are the beaver brothers called? | Norbert and Daggett | Tom and Jerry | Ed and Eddy | Phil and Lil",
     "Where do the brothers live? | In their own dam | In a tree house | In a boat | In a cave"]],
  ["catdog", "CatDog", "nick", 1998, "Cartoon", "A cat and a dog share one body, with a head at each end and very different ideas about fun.",
    ["What is strange about CatDog? | A cat head and a dog head share one body | It can fly | It is invisible | It talks backward",
     "Which half likes to stay clean and calm? | Cat | Dog | Both | Neither"]],
  ["thornberrys", "The Wild Thornberrys", "nick", 1998, "Cartoon", "Eliza Thornberry travels the world with her nature-filming family, and she has a secret: she can talk to animals.",
    ["What is Eliza's secret? | She can talk to animals | She can fly | She can turn invisible | She can read minds",
     "What is the name of Eliza's chimpanzee friend? | Darwin | Donnie | Nigel | Debbie",
     "What do Eliza's parents do? | Make nature films | Run a zoo | Teach school | Sell ice cream"]],
  ["spongebob", "SpongeBob SquarePants", "nick", 1999, "Cartoon", "A cheerful sea sponge lives in a pineapple under the sea in Bikini Bottom and flips burgers at the Krusty Krab.",
    ["Where does SpongeBob live? | In a pineapple | In a rock | In a shell | In a boat",
     "What is the name of SpongeBob's starfish best friend? | Patrick | Squidward | Plankton | Gary",
     "What kind of pet is Gary? | A snail | A crab | A fish | A jellyfish"]],
  ["rocketpower", "Rocket Power", "nick", 1999, "Cartoon", "Otto, Reggie, Twister and Sam skate, surf and play hockey in a California beach town.",
    ["What do the Rocket Power kids love? | Skating, surfing and other sports | Cooking | Spelling bees | Space travel"]],
  ["bluesclues", "Blue's Clues", "nick", 1996, "Live action and cartoon", "Steve and his puppy Blue invite children at home to find paw print clues and solve a puzzle.",
    ["What color is the puppy Blue? | Blue | Red | Yellow | Green",
     "What does Steve write the clues in? | His Handy Dandy Notebook | A chalkboard | A phone | A newspaper",
     "What marks the clues? | Paw prints | Stars | Stickers | Footprints of a cat"]],
  ["littlebear", "Little Bear", "nick", 1995, "Cartoon", "A gentle little bear explores the woods and plays with his friends Duck, Hen, Cat and Owl, from the books by Else Holmelund Minarik.", []],
  ["littlebill", "Little Bill", "nick", 1999, "Cartoon", "Five-year-old Little Bill learns about family, friends and his neighborhood, from books by Bill Cosby.", []],
  ["kipper", "Kipper", "nick", 1997, "Cartoon", "Kipper, a friendly dog, plays simple, gentle games with his friends Tiger, Pig and Arnold.", []],
  ["maisy", "Maisy", "nick", 1999, "Cartoon", "Maisy the mouse and her friends Charley, Tallulah, Cyril and Eddie enjoy everyday fun in bright, bold colors.", []],
  ["busyworld", "The Busy World of Richard Scarry", "nick", 1994, "Cartoon", "Lowly Worm, Huckle Cat and the animals of Busytown work, play and help each other.", []],
  ["gullah", "Gullah Gullah Island", "nick", 1994, "Live action", "A family on a sunny island sings, dances and learns, with their big yellow tadpole friend Binyah Binyah.", []],
  ["eureeka", "Eureeka's Castle", "nick", 1989, "Puppets", "Puppet friends live in a castle inside a giant's music box, with Eureeka the young sorceress.", []],
  ["allegra", "Allegra's Window", "nick", 1994, "Puppets", "Allegra, a young puppet girl, learns about her world with her friends and family.", []],
  ["kablam", "KaBlam!", "nick", 1996, "Cartoon", "Henry and June introduce short cartoons in many different styles, as if from a comic book.", []],
  ["fairlyodd", "The Fairly OddParents", "nick", 2001, "Cartoon", "Timmy Turner has two fairy godparents who grant his wishes, which never turn out quite as he planned.",
    ["What are Timmy's fairy godparents called? | Cosmo and Wanda | Ren and Stimpy | Pinky and Brain | Phil and Lil",
     "What color is Timmy's hat? | Pink | Blue | Green | Black"]],
  ["jimmyneutron", "The Adventures of Jimmy Neutron, Boy Genius", "nick", 2002, "Cartoon", "Jimmy, a boy inventor, builds amazing gadgets that cause trouble in the town of Retroville.", []],
  // Cartoon Network
  ["dexter", "Dexter's Laboratory", "cn", 1996, "Cartoon", "Boy genius Dexter hides a huge secret laboratory behind his bedroom bookcase, and his big sister Dee Dee keeps getting in.",
    ["What is Dexter's sister called? | Dee Dee | Blossom | Debbie | Susie",
     "Where is Dexter's secret laboratory? | Behind his bedroom bookcase | In the garage | In the attic | Under the school",
     "Who is Dexter's rival genius? | Mandark | Mojo Jojo | Plankton | The Brain"]],
  ["johnnybravo", "Johnny Bravo", "cn", 1997, "Cartoon", "Johnny, a muscly young man with tall hair and sunglasses, keeps trying to look cool, and it never works.",
    ["What does Johnny Bravo always wear on his face? | Sunglasses | A mask | A beard | A monocle"]],
  ["cowchicken", "Cow and Chicken", "cn", 1997, "Cartoon", "A cow and a chicken are sister and brother with human parents, and they have very strange adventures.",
    ["What are Cow and Chicken to each other? | Sister and brother | Neighbors | Cousins | Classmates"]],
  ["weasel", "I Am Weasel", "cn", 1997, "Cartoon", "Weasel is brilliant and popular at everything, while his jealous rival, I.R. Baboon, always comes off worse.",
    ["Who is Weasel's jealous rival? | I.R. Baboon | Mojo Jojo | Mandark | Plankton"]],
  ["powerpuff", "The Powerpuff Girls", "cn", 1998, "Cartoon", "Three super-powered little sisters, Blossom, Bubbles and Buttercup, protect the city of Townsville.",
    ["Who made the Powerpuff Girls? | Professor Utonium | Mojo Jojo | Dexter | The Mayor",
     "What city do they protect? | Townsville | Bikini Bottom | Elwood City | O-Town",
     "What extra ingredient gave them their powers? | Chemical X | Moon dust | Gamma rays | Fairy magic"]],
  ["edds", "Ed, Edd n Eddy", "cn", 1999, "Cartoon", "Three boys named Ed, Edd and Eddy dream up schemes in their cul-de-sac to earn money for candy.",
    ["What candy do the Eds want most? | Jawbreakers | Gum | Lollipops | Chocolate bars",
     "What is Edd's nickname? | Double D | Big Ed | Little E | Professor"]],
  ["courage", "Courage the Cowardly Dog", "cn", 1999, "Cartoon", "Courage, a timid pink dog, bravely protects his elderly owners from spooky trouble in the middle of Nowhere, Kansas.",
    ["What color is Courage? | Pink | Brown | White | Blue",
     "Where does Courage live? | Nowhere, Kansas | Townsville | Bikini Bottom | Bluffington",
     "What are Courage's owners called? | Muriel and Eustace | Stu and Didi | Nigel and Marianne | Grandpa and Grandma Read"]],
  ["mikeluog", "Mike, Lu & Og", "cn", 1999, "Cartoon", "Mike, an exchange student from New York, goes to live on a tiny island with Lu, its self-named princess, and Og, a boy inventor.", []],
  ["sheep", "Sheep in the Big City", "cn", 2000, "Cartoon", "Sheep leaves the farm for the big city, running from a secret army that wants him for a sheep-powered ray gun.", []],
  ["knd", "Codename: Kids Next Door", "cn", 2002, "Cartoon", "Five kids run a secret club that fights grown-ups' unfair rules with homemade gadgets.", []],
  // PBS Kids
  ["arthur", "Arthur", "pbs", 1996, "Cartoon", "Arthur Read, an aardvark in third grade, handles school, friends and his little sister D.W. in Elwood City, from the books by Marc Brown.",
    ["What kind of animal is Arthur? | An aardvark | A bear | A mouse | A rabbit",
     "What is Arthur's little sister called? | D.W. | Francine | Muffy | Sue Ellen",
     "What is the name of Arthur's rabbit best friend? | Buster | Binky | Brain | George"]],
  ["barney", "Barney & Friends", "pbs", 1992, "Live action and costumes", "A big, friendly purple dinosaur sings, plays and learns with a group of children.",
    ["What color is Barney? | Purple | Green | Blue | Red",
     "What is the name of the little green dinosaur with a yellow blanket? | Baby Bop | BJ | Riff | Littlefoot",
     "What kind of animal is Barney? | A dinosaur | A dragon | A bear | A frog"]],
  ["sesame", "Sesame Street", "pbs", 1969, "Puppets and live action", "Muppet friends and people on a city street teach letters, numbers and kindness. On TV since 1969.",
    ["What color is Elmo? | Red | Blue | Green | Orange",
     "Who loves cookies more than anything? | Cookie Monster | Big Bird | Oscar | Grover",
     "Where does Oscar the Grouch live? | In a trash can | In a nest | In a castle | In a boat"]],
  ["mrrogers", "Mister Rogers' Neighborhood", "pbs", 1968, "Live action and puppets", "Fred Rogers talks gently with children about feelings, and a trolley carries viewers to the Neighborhood of Make-Believe.",
    ["What does Mister Rogers change into when he comes home? | A cardigan sweater and sneakers | A suit | A cape | Pajamas",
     "What takes viewers to the Neighborhood of Make-Believe? | A trolley | A bus | A rocket | A boat"]],
  ["schoolbus", "The Magic School Bus", "pbs", 1994, "Cartoon", "Ms. Frizzle takes her class on wild science field trips in a school bus that can shrink, fly or swim.",
    ["What is the teacher called? | Ms. Frizzle | Mrs. Puff | Miss Read | Ms. Darling",
     "What kind of pet does Ms. Frizzle have? | A lizard named Liz | A cat named Kit | A parrot named Polly | A snake named Sam",
     "What does the class learn about on their trips? | Science | Cooking | Music | Spelling"]],
  ["wishbone", "Wishbone", "pbs", 1995, "Live action", "Wishbone, a Jack Russell terrier with a big imagination, pictures himself as the hero of famous books.",
    ["What kind of dog is Wishbone? | A Jack Russell terrier | A beagle | A poodle | A collie",
     "Where do Wishbone's daydreams come from? | Famous books | Movies | Video games | Songs"]],
  ["zoboomafoo", "Zoboomafoo", "pbs", 1999, "Live action and puppets", "The Kratt brothers and Zoboomafoo, a talking lemur, teach children about real animals.",
    ["What kind of animal is Zoboomafoo? | A lemur | A monkey | A bat | A squirrel"]],
  ["dragontales", "Dragon Tales", "pbs", 1999, "Cartoon", "Emmy and her little brother Max use a magic dragon scale to visit Dragon Land and play with their dragon friends.",
    ["What are the two children called? | Emmy and Max | Phil and Lil | Tommy and Dil | Emily and Clifford",
     "What takes them to Dragon Land? | A magic dragon scale | A school bus | A magic window | A rocket"]],
  ["teletubbies", "Teletubbies", "pbs", 1998, "Costumes", "Four colorful creatures with screens on their tummies play on green hills under a sun with a baby's face.",
    ["How many Teletubbies are there? | Four | Three | Five | Two",
     "What do Teletubbies have on their tummies? | Screens | Pockets | Stars | Buttons",
     "What is special about the sun? | It has a baby's face | It is purple | It sings | It is square"]],
  ["clifford", "Clifford the Big Red Dog", "pbs", 2000, "Cartoon", "Emily Elizabeth and her giant red dog Clifford share adventures on Birdwell Island, from the books by Norman Bridwell.",
    ["What color is Clifford? | Red | Blue | Brown | Yellow",
     "Who owns Clifford? | Emily Elizabeth | Eliza | Elmo | Emmy"]],
  ["caillou", "Caillou", "pbs", 2000, "Cartoon", "Caillou, a curious four-year-old, discovers everyday things with his family and friends.", []],
  ["readingrainbow", "Reading Rainbow", "pbs", 1983, "Live action", "LeVar Burton shares children's books and takes viewers to the places and ideas inside them.", []],
  ["billnye", "Bill Nye the Science Guy", "pbs", 1993, "Live action", "Bill Nye uses fast, funny experiments to explain a new science topic in each show.", []],
  ["theodore", "Theodore Tugboat", "pbs", 1993, "Model boats", "A friendly tugboat named Theodore works and learns with the other boats in a busy harbor.", []],
  ["lambchop", "Lamb Chop's Play-Along", "pbs", 1992, "Puppets and live action", "Shari Lewis and her sock puppet friends, Lamb Chop, Charlie Horse and Hush Puppy, play games and tell jokes.",
    ["What kind of puppet is Lamb Chop? | A sock puppet | A string puppet | A finger puppet | A shadow puppet"]],
  ["shiningtime", "Shining Time Station", "pbs", 1989, "Live action and models", "A tiny conductor at a train station tells stories about Thomas the Tank Engine and his friends.", []],
  ["comfycouch", "The Big Comfy Couch", "pbs", 1995, "Live action", "Loonette the clown and her doll Molly play, stretch and learn on their giant couch.", []],
  ["puzzleplace", "The Puzzle Place", "pbs", 1995, "Puppets", "Six puppet kids from different backgrounds meet at the Puzzle Place to play and work things out together.", []],
  ["virtues", "Adventures from the Book of Virtues", "pbs", 1996, "Cartoon", "Two children learn about honesty, courage and kindness from stories their animal friends tell.", []],
  ["krattscreatures", "Kratts' Creatures", "pbs", 1996, "Live action", "Brothers Chris and Martin Kratt travel the world to meet wild animals up close.", []],
  ["cyberchase", "Cyberchase", "pbs", 2002, "Cartoon", "Three kids use math to stop the villain Hacker from taking over Cyberspace.", []],
  ["libertyskids", "Liberty's Kids", "pbs", 2002, "Cartoon", "Young reporters cover the American Revolution and meet the people who shaped it.", []],
  // Disney
  ["ducktales", "DuckTales", "disney", 1987, "Cartoon", "Rich Uncle Scrooge McDuck goes on treasure hunts around the world with his three grand-nephews.",
    ["What are Scrooge's grand-nephews called? | Huey, Dewey and Louie | Phil, Lil and Dil | Ed, Edd and Eddy | Yakko, Wakko and Dot",
     "Who is the rich duck uncle? | Scrooge McDuck | Darkwing Duck | Donald Duck | Launchpad McQuack"]],
  ["rescuerangers", "Chip 'n Dale Rescue Rangers", "disney", 1989, "Cartoon", "Chipmunks Chip and Dale run a detective agency that solves cases too small for the police.", []],
  ["talespin", "TaleSpin", "disney", 1990, "Cartoon", "Baloo the bear flies cargo planes and gets into high-flying adventures.", []],
  ["darkwing", "Darkwing Duck", "disney", 1991, "Cartoon", "A masked duck superhero fights crime in the city of St. Canard while raising his adopted daughter.", []],
  ["goofttroop", "Goof Troop", "disney", 1992, "Cartoon", "Goofy and his son Max live in the town of Spoonerville, next door to grumpy Pete and his family.",
    ["What is Goofy's son called? | Max | Pete | PJ | Huey"]],
  ["gargoyles", "Gargoyles", "disney", 1994, "Cartoon", "Stone gargoyles from Scotland wake each night in New York City to protect the people there.", []],
  ["timonpumbaa", "Timon & Pumbaa", "disney", 1995, "Cartoon", "A meerkat and a warthog go on silly adventures around the world.",
    ["What animals are Timon and Pumbaa? | A meerkat and a warthog | A lion and a bird | A mouse and a pig | A monkey and a boar"]],
  ["recess", "Recess", "disney", 1997, "Cartoon", "T.J. and his five friends make the most of recess at Third Street School.",
    ["What is the name of the school in Recess? | Third Street School | Lakewood Elementary | Elwood City School | Bluffington School"]],
  ["pepperann", "Pepper Ann", "disney", 1997, "Cartoon", "Twelve-year-old Pepper Ann tries to make sense of middle school with her best friends.", []],
  ["dalmatians", "101 Dalmatians: The Series", "disney", 1997, "Cartoon", "Dalmatian puppies on a farm get into adventures while Cruella de Vil schemes nearby.", []],
  ["bluehouse", "Bear in the Big Blue House", "disney", 1997, "Puppets", "Bear welcomes viewers into his big blue house, where he and his friends learn about growing up.",
    ["Who does Bear talk with at the end of each day? | Luna the moon | Pip and Pop | Tutter the mouse | Ojo the bear cub",
     "What color is Bear's house? | Blue | Red | Yellow | Green"]],
  ["pbjotter", "PB&J Otter", "disney", 1998, "Cartoon", "Three otter siblings, Peanut, Baby Butter and Jelly, play on Lake Hoohaw.", []],
  ["rolypolyolie", "Rolie Polie Olie", "disney", 1998, "Computer cartoon", "Olie, a round little robot boy, lives in a round world with his family and his dog Spot.", []],
  // Saturday Morning and More
  ["tinytoons", "Tiny Toon Adventures", "saturday", 1990, "Cartoon", "Young cartoon stars learn to be funny at Acme Looniversity.", []],
  ["animaniacs", "Animaniacs", "saturday", 1993, "Cartoon", "The Warner siblings, Yakko, Wakko and Dot, escape from the studio water tower and cause zany trouble.",
    ["Where are the Warner siblings kept? | The studio water tower | A castle | A zoo | A spaceship",
     "What are the three Warner siblings called? | Yakko, Wakko and Dot | Huey, Dewey and Louie | Ed, Edd and Eddy | Blossom, Bubbles and Buttercup"]],
  ["pinkybrain", "Pinky and the Brain", "saturday", 1995, "Cartoon", "Two lab mice, one clever and one silly, try every night to take over the world.",
    ["What do Pinky and the Brain try to do every night? | Take over the world | Escape to the moon | Win a cheese contest | Find a treasure",
     "What kind of animals are they? | Lab mice | Hamsters | Rats on a farm | Squirrels"]],
  ["ninjaturtles", "Teenage Mutant Ninja Turtles", "saturday", 1987, "Cartoon", "Four turtle brothers trained in ninja skills live in the sewers of New York and love pizza.",
    ["What food do the turtles love? | Pizza | Tacos | Ice cream | Hot dogs",
     "Who is the turtles' rat teacher? | Splinter | Shredder | April | Casey",
     "Where do the turtles live? | In the sewers | In a tree house | On a ship | In a castle"]],
  ["captainplanet", "Captain Planet and the Planeteers", "saturday", 1990, "Cartoon", "Five young people with magic rings work together to protect the Earth from polluters.",
    ["How many Planeteers are there? | Five | Three | Four | Six"]],
  ["batmantas", "Batman: The Animated Series", "saturday", 1992, "Cartoon", "Batman protects Gotham City in dark, art-deco styled stories.", []],
  ["xmen", "X-Men", "saturday", 1992, "Cartoon", "A team of mutants with special powers fights to protect a world that fears them.", []],
  ["garfield", "Garfield and Friends", "saturday", 1988, "Cartoon", "Lazy, lasagna-loving Garfield and the animals of U.S. Acres star in short, funny stories.",
    ["What food does Garfield love most? | Lasagna | Fish | Cheese | Carrots"]],
  ["bobbysworld", "Bobby's World", "saturday", 1990, "Cartoon", "Four-year-old Bobby's big imagination turns everyday family life into adventures.", []],
  ["eekthecat", "Eek! The Cat", "saturday", 1992, "Cartoon", "A kind-hearted purple cat tries to help everyone, and it always goes wrong for him.", []],
  ["bumpinthenight", "Bump in the Night", "saturday", 1994, "Clay animation", "Mr. Bumpy, a little green monster, lives under a boy's bed and gets into mischief at night.", []],
  ["madeline", "Madeline", "saturday", 1993, "Cartoon", "Brave little Madeline lives in an old house in Paris with eleven other girls and Miss Clavel, from the books by Ludwig Bemelmans.", []],
  ["babar", "Babar", "saturday", 1989, "Cartoon", "Babar, king of the elephants, tells his children stories of his life, from the French books.", []],
  ["pokemon", "Pokémon", "saturday", 1998, "Cartoon", "Ash Ketchum travels with his partner Pikachu, catching and training Pokémon to become a Pokémon Master.",
    ["Who is Ash's partner Pokémon? | Pikachu | Charmander | Squirtle | Jigglypuff"]],
  ["spiderman94", "Spider-Man", "saturday", 1994, "Cartoon", "Peter Parker balances school and work with life as the web-slinging hero Spider-Man.", []],
  // Preschool Around the World
  ["bananas", "Bananas in Pyjamas", "world", 1992, "Costumes", "Two cheerful bananas in striped pyjamas, B1 and B2, play with their teddy bear friends and Rat in a Hat, from Australia.",
    ["What are the two bananas called? | B1 and B2 | Tinky and Winky | Bob and Larry | Pip and Pop",
     "Who is the sneaky friend who wears a hat? | Rat in a Hat | Cat in a Hat | Bear in a Box | Fox in Socks",
     "What are Amy, Lulu and Morgan? | Teddy bears | Bananas | Cows | Dolls"]],
  ["thomas", "Thomas the Tank Engine and Friends", "world", 1984, "Model trains", "Thomas, a cheeky little blue engine, works on the Island of Sodor with his engine friends, from Britain.",
    ["What color is Thomas? | Blue | Red | Green | Yellow",
     "What island do the engines live on? | Sodor | Birdwell | Hawaii | Gullah Gullah"]],
  ["bobbuilder", "Bob the Builder", "world", 1999, "Puppet animation", "Bob and his talking machines, like Scoop the digger and Dizzy the cement mixer, build and fix things, from Britain.",
    ["What is the name of Bob's yellow digger? | Scoop | Muck | Lofty | Dizzy"]],
  ["postmanpat", "Postman Pat", "world", 1981, "Puppet animation", "Pat and his black and white cat Jess deliver the post in a quiet English valley.", []],
  ["noddy", "Noddy's Toyland Adventures", "world", 1992, "Puppet animation", "Noddy, a little wooden toy, drives his taxi around Toyland with his friend Big Ears.", []],
  ["firemansam", "Fireman Sam", "world", 1987, "Puppet animation", "Sam, a brave firefighter in a small Welsh village, keeps everyone safe.", []],
  ["tots", "Tots TV", "world", 1993, "Puppets", "Three rag doll friends, Tilly, Tom and Tiny, play and tell stories in their secret cottage.", []],
  ["rupert", "Rupert", "world", 1991, "Cartoon", "Rupert Bear, in his red sweater and yellow checked scarf, has magical adventures in Nutwood.", []],
  // Faith and Values
  ["veggietales", "VeggieTales", "faith", 1993, "Computer cartoon", "Vegetables like Bob the Tomato and Larry the Cucumber act out Bible stories and lessons with songs and silly jokes.",
    ["What vegetable is Bob? | A tomato | A cucumber | A carrot | A pea",
     "What vegetable is Larry? | A cucumber | A tomato | An onion | A potato",
     "What does Larry sing in the middle of many shows? | A silly song | A lullaby | A national anthem | A sea shanty"]],
  ["odyssey", "Adventures in Odyssey", "faith", 1991, "Cartoon", "Kind Mr. Whittaker helps the children of the town of Odyssey learn lessons about faith and right and wrong.", []],
  ["mcgee", "McGee and Me!", "faith", 1989, "Live action and cartoon", "Nick, a boy who loves to draw, gets advice and trouble from McGee, the cartoon character he created.", []],
  ["superbook", "Superbook", "faith", 1981, "Cartoon", "Children and their robot friend are carried back in time by a magic book to see Bible stories happen.", []],
  ["davey", "Davey and Goliath", "faith", 1960, "Clay animation", "A boy named Davey and his talking dog Goliath learn about kindness and faith.", []],
  ["penguins", "3-2-1 Penguins!", "faith", 2000, "Computer cartoon", "Twins Jason and Michelle travel in a toy spaceship with four penguins and learn lessons about right and wrong.", []]
];

var SHOWS = SHOW_ROWS.map(([id, name, channel, year, kind, desc, quiz]) => ({
  id, name, channel, year, kind, desc,
  quiz: quiz.map(line => line.split("|").map(x => x.trim()))
}));
var SHOW = {};
for (const s of SHOWS) SHOW[s.id] = s;

// Places to watch: searches on sites that point to legal streaming and official channels.
var watchLinks = function (show) {
  const q = encodeURIComponent(show.name);
  return [
    ["Find where to stream it", "https://www.justwatch.com/us/search?q=" + q],
    ["Search for its official YouTube channel", "https://www.youtube.com/results?search_query=" + encodeURIComponent(show.name + " official channel")]
  ];
};

// A quiz in a new order, with the answers mixed: [question, [choices], right index].
var makeQuiz = function (show, rnd) {
  rnd = rnd || Math.random;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return shuffle(show.quiz.map(([q, right, ...wrong]) => { const c = shuffle([right, ...wrong]); return [q, c, c.indexOf(right)]; }));
};
var quizPoints = show => show.quiz.length * 10;

var searchShows = function (text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return SHOWS.filter(s => words.every(w => (s.name + " " + s.desc + " " + s.year).toLowerCase().includes(w)));
};

if (typeof module !== "undefined" && module.exports) module.exports = { CHANNELS, SHOWS, SHOW, watchLinks, makeQuiz, quizPoints, searchShows };
