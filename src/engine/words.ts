/**
 * The word lists. Every word is plain, family friendly and something most
 * people can describe with a short clue. No brand names.
 */
export interface Category {
  id: string;
  name: string;
  words: string[];
}

const list = (words: string): string[] => words.split(',').map((w) => w.trim());

export const CATEGORIES: Category[] = [
  {
    id: 'animals',
    name: 'Animals',
    words: list(
      'Elephant, Giraffe, Penguin, Dolphin, Kangaroo, Octopus, Butterfly, Rabbit, Squirrel, Hedgehog, Turtle, Owl, Fox, Bear, Lion, Zebra, Camel, Horse, Cow, Pig, Sheep, Duck, Frog, Snake, Crocodile, Shark, Whale, Bee, Spider, Ladybug, Parrot, Peacock, Flamingo, Koala, Panda, Raccoon, Skunk, Moose, Beaver, Hamster',
    ),
  },
  {
    id: 'food',
    name: 'Food',
    words: list(
      'Pizza, Pancakes, Spaghetti, Tacos, Popcorn, Ice cream, Watermelon, Banana, Strawberry, Pineapple, Carrot, Broccoli, Corn, Potato, Cheese, Bread, Butter, Honey, Peanut butter, Sandwich, Soup, Salad, Hamburger, Hot dog, Burrito, Sushi, Cupcake, Doughnut, Cookie, Chocolate, Apple pie, Waffle, Bacon, Scrambled eggs, Oatmeal, Pickle, Lemon, Pretzel, Jam, Rice',
    ),
  },
  {
    id: 'home',
    name: 'Around the house',
    words: list(
      'Pillow, Blanket, Toothbrush, Mirror, Lamp, Sofa, Fridge, Oven, Microwave, Toaster, Broom, Vacuum cleaner, Washing machine, Bathtub, Shower, Towel, Soap, Clock, Curtains, Doorbell, Key, Stairs, Bookshelf, Candle, Scissors, Umbrella, Laundry basket, Trash can, Remote control, Light switch, Spoon, Fork, Frying pan, Teapot, Bucket, Ladder, Hammer, Flashlight, Rug, Alarm clock',
    ),
  },
  {
    id: 'places',
    name: 'Places',
    words: list(
      'Beach, Library, Hospital, Airport, Zoo, Museum, Movie theater, Grocery store, Farm, Playground, Swimming pool, Restaurant, Bakery, Bank, Post office, Fire station, Train station, Campground, Castle, Desert, Island, Mountain, Forest, Cave, Waterfall, Lighthouse, Bridge, Aquarium, Amusement park, Stadium, Dentist, Barber shop, Gas station, Hotel, Garden, Parking lot, Elevator, Attic, Basement, Tree house',
    ),
  },
  {
    id: 'jobs',
    name: 'Jobs',
    words: list(
      'Teacher, Doctor, Nurse, Dentist, Firefighter, Police officer, Farmer, Chef, Baker, Pilot, Astronaut, Bus driver, Mail carrier, Plumber, Electrician, Carpenter, Painter, Librarian, Scientist, Veterinarian, Lifeguard, Photographer, Musician, Dancer, Actor, Author, Judge, Mechanic, Gardener, Hairdresser, Zookeeper, Sailor, Clown, Magician, Coach, Referee, Babysitter, Waiter, Detective, Weather forecaster',
    ),
  },
  {
    id: 'sports',
    name: 'Sports and games',
    words: list(
      'Soccer, Basketball, Baseball, Football, Tennis, Golf, Swimming, Bowling, Ice skating, Skiing, Snowboarding, Surfing, Volleyball, Hockey, Gymnastics, Karate, Archery, Fishing, Hiking, Rock climbing, Jump rope, Hopscotch, Hide and seek, Tag, Tug of war, Chess, Checkers, Jigsaw puzzle, Marbles, Dominoes, Charades, Kite flying, Skateboarding, Horseback riding, Badminton, Darts, Sack race, Musical chairs, Trampoline, Table tennis',
    ),
  },
  {
    id: 'outdoors',
    name: 'Nature and weather',
    words: list(
      'Rainbow, Thunder, Lightning, Snow, Fog, Wind, Hail, Tornado, Volcano, Earthquake, River, Lake, Ocean, Sunset, Moon, Stars, Cloud, Puddle, Icicle, Mud, Sand, Rock, Leaf, Flower, Cactus, Pine cone, Acorn, Mushroom, Spider web, Bird nest, Seashell, Campfire, Shadow, Grass, Sunflower, Dandelion, Wave, Canyon, Frost, Sunrise',
    ),
  },
  {
    id: 'school',
    name: 'School',
    words: list(
      'Pencil, Eraser, Backpack, Homework, Recess, Lunch box, Whiteboard, Desk, Glue, Crayons, Ruler, Calculator, Spelling test, Science fair, Field trip, School bus, Principal, Gym class, Art class, Cafeteria, Locker, Report card, Dictionary, Globe, Notebook, Permission slip, Substitute teacher, Fire drill, Yearbook, Bell, Math, History, Book report, Show and tell, Hallway pass, Graduation, Paint, Computer, Stapler, Paper airplane',
    ),
  },
  {
    id: 'vehicles',
    name: 'Things that go',
    words: list(
      'Bicycle, Motorcycle, Fire truck, Ambulance, Airplane, Helicopter, Hot air balloon, Rocket, Submarine, Sailboat, Canoe, Cruise ship, Train, Subway, Tractor, Bulldozer, Dump truck, Garbage truck, Taxi, School bus, Scooter, Skateboard, Wagon, Sled, Snowplow, Golf cart, Tow truck, Race car, Wheelchair, Stroller, Shopping cart, Roller skates, Unicycle, Ferry, Parachute, Raft, Crane, Camper van, Tricycle, Escalator',
    ),
  },
  {
    id: 'clothes',
    name: 'Things you wear',
    words: list(
      'Socks, Mittens, Scarf, Raincoat, Boots, Sandals, Sunglasses, Baseball cap, Pajamas, Swimsuit, Tie, Belt, Watch, Necklace, Ring, Earrings, Sweater, Jeans, Shorts, Dress, Apron, Helmet, Slippers, Bathrobe, Backpack, Costume, Crown, Cape, Overalls, Vest, Shoelaces, Zipper, Button, Pocket, Hoodie, Earmuffs, Goggles, Uniform, High heels, Bow tie',
    ),
  },
  {
    id: 'fun',
    name: 'Fun and music',
    words: list(
      'Birthday party, Fireworks, Balloon, Bubbles, Piñata, Magic trick, Puppet show, Circus, Parade, Karaoke, Piano, Guitar, Drums, Violin, Trumpet, Flute, Harmonica, Choir, Cartoon, Dinosaur, Dragon, Pirate, Robot, Superhero, Wizard, Mermaid, Unicorn, Time machine, Treasure map, Snow globe, Yo-yo, Teddy bear, Dollhouse, Building blocks, Slide, Swing, Roller coaster, Sandcastle, Pillow fort, Sleepover',
    ),
  },
  {
    id: 'christmas',
    name: 'Christmas and winter',
    words: list(
      'Christmas tree, Stocking, Candy cane, Snowman, Reindeer, Sleigh, Gingerbread house, Mistletoe, Wreath, Ornament, Star, Angel, Santa Claus, Elf, Chimney, Wrapping paper, Ribbon, Present, Hot chocolate, Eggnog, Carolers, Nativity scene, Christmas lights, Advent calendar, Snowball fight, Snow angel, Fireplace, Mittens, Jingle bells, Tinsel, Fruitcake, Christmas card, Ugly sweater, Nutcracker, Ice skates, Sugar cookies, North Pole, Shepherd, Tamales, Winter break',
    ),
  },
];
