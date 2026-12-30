// Other ways of asking the questions in js/faq.js. The assistant compares what a visitor types with
// these, so adding a line here teaches it. Run `npm run teach` afterwards. "-" holds questions it should not try to answer.
(function (root) {
  const Site = (root.Site = root.Site || {});
  const lines = (text) => text.trim().split('\n').map((line) => line.trim());

  Site.asks = {
    cost: lines(`
      do you send an invoice every month
      is hiring you expensive
      what do you charge for each stage
      roughly how much would this come to
      do I pay per stage
      how do you bill
      when do I have to pay
      How much does it cost?
      what are your prices
      how much do you charge for a project
      can I get a quotation
      price of cans for beer
      are your services free
      is there a discount
      what are your fees
      what do you charge
      how much is a consultation
      what budget do I need
      is it expensive to work with you
      do you have a price list
      what is your hourly rate
      what will I have to pay
      can we afford you
      is the first call free
      how are your services priced
      do you work for a fixed price or by the day
      send me a quote for a project`),
    cheapest: lines(`
      the pack with the lowest price
      we have a small budget which pack should we use
      which pack is cheapest
      what is the cheapest packaging for juice
      what is the least expensive pack
      which container is cheapest to buy
      most affordable packaging option
      which pack costs less
      lowest cost packaging
      low budget packaging for a drink
      is plastic cheaper than glass
      are cans cheaper than bottles
      which format costs the least money`),
    saving: lines(`
      the bottles eat into our profit
      packaging takes too much of our profit
      make our cans thinner to save money
      use less glass
      can you make my bottle cheaper
      we want to reduce the cost of our current pack
      our packaging costs are too high
      we pay too much for bottles
      help me spend less on packaging
      cut packaging costs
      make the bottle lighter
      use less material in the pack
      lightweight our glass bottle
      reduce the weight of the can
      bring down the cost of our cartons
      save money on our current packaging
      our margins are thin and the pack is expensive`),
    minimum: lines(`
      are 1000 bottles too few
      can I order just a few cans
      the fewest units a supplier will make
      we only make a few hundred bottles a month
      is 500 too few
      would a factory make only 1000 for me
      the least I can have made
      can I get a small number of cartons
      is there a smallest batch
      what is the minimum order
      MOQ for printed cans?
      can I order a small batch
      what is the smallest quantity I can order
      how few can I buy
      do factories take small orders
      can I start with a small run
      we only need a few hundred
      we only want a thousand units
      can I order just 200 bottles
      is there a minimum number of cans
      what volume do suppliers require
      lowest quantity a manufacturer will make
      is our volume too low
      do you accept small quantities`),
    time: lines(`
      we have an event soon will it be ready
      can this be done by a certain month
      how long before it is on the shelf
      is there enough time before our launch
      we have a deadline
      how long does it take
      How soon can we launch?
      what is the lead time for cans
      how many months does a project last
      when can we launch
      can we be on sale by summer
      we want to launch before the holidays
      is six weeks enough time
      is two months realistic
      how fast can you do it
      what is your turnaround
      how quickly can this be finished
      when would it be ready
      we are in a hurry
      we need this done urgently
      how long until our drink is in shops`),
    copacker: lines(`
      we have nowhere to bottle our drink
      we have no machinery
      we need someone to do the filling
      my kitchen is too small to bottle it
      who can produce my drink for me
      I dont have a filling line
      do you know any co-packers
      who can fill my cans
      can you find a supplier
      I have no equipment
      we don't have our own factory
      we have nowhere to fill it
      we do not own a bottling machine
      who can bottle my drink
      find me a contract packer
      can another company fill it for us
      do I need to buy a filling machine
      I need a bottling plant
      looking for a contract filler
      who makes and fills the packs
      can someone else produce it for me
      help me find a manufacturer
      find suppliers for cans`),
    start: lines(`
      I want to go ahead what do I do
      what do I need before I contact you
      how do we get going
      we are ready to begin what now
      what should be ready before the first call
      how do I get started
      what information do you need
      what do you need to know from me
      what information should I prepare
      what details should I send
      what should I have ready before we talk
      what do I need to bring
      how do we begin
      how can we start working together
      what is the first step
      what will you ask me first
      what should I put in the enquiry`),
    commit: lines(`
      is it all or nothing
      am I locked in after signing
      can we hire you for one small piece
      do I have to take all the stages
      can I use you just for finding suppliers
      we only want the first stage
      can we end the project early
      is there a long contract
      do I have to do the whole project
      I only need help with one part of it
      can I stop after the first stage
      can we stop halfway
      can I cancel the project
      am I tied into a contract
      do I have to sign up for everything
      can I hire you for one thing only
      we just want help with testing
      I only need advice on suppliers
      can we pick just one service
      do you do small pieces of work
      are we committed once we start`),
    stages: lines(`
      what will I have in my hands at the end
      how is the project divided
      how is the work organised
      what happens in each step
      what do you do first
      how does it work
      what are the steps
      explain your process
      what are the stages
      how do you work
      what does a typical project look like
      take me through a project from start to finish
      what happens after we start
      what do we receive at the end of each stage
      what is your approach
      what comes first and what comes next
      describe your method
      what will you deliver`),
    trial: lines(`
      do you watch the first run at the plant
      will you test the pack on our equipment
      do you go to the factory for the first filling
      how do we know the pack will not fail
      do you check the filling line
      what is a line trial
      do you do testing
      how do you test the pack
      do you test before production
      will the pack run on our machine
      how do I know it works on my line
      do you attend the trial
      will you be there on the first production day
      are you there when we fill it for the first time
      what is a test run
      are you at the plant during filling
      what do you check when the line is running`),
    shelf: lines(`
      how can we get a later expiry date
      extend the best before date
      my drink turns sour quickly
      the taste changes after some weeks
      why does my juice ferment in the bottle
      how long can I store it
      how do I get a longer shelf life
      when will my drink expire
      why does my drink go off
      what makes a drink spoil
      my drink tastes bad after a few weeks
      my drink tastes stale after a while
      the juice changes colour after a month
      my product separates in the bottle
      how can I make my drink last longer
      stop my drink from going bad
      keep my drink fresh
      how many months will it keep
      does it need a fridge
      the flavour fades after some time`),
    green: lines(`
      which pack does the least harm to nature
      are pouches recyclable
      is glass greener than plastic
      can the carton be recycled
      which pack is most sustainable
      is PET recyclable?
      which is better for the planet, glass or cans
      are cartons recylable
      I want eco friendly packaging
      which pack is best for the environment
      what is the greenest option
      is it bad for the planet
      can people recycle the pack
      do cans get recycled
      which has the lowest carbon footprint
      we want to use less plastic
      is there biodegradable packaging
      compostable bottles
      what happens to the pack when people throw it away
      we want sustainable packaging
      lowest environmental impact`),
    labels: lines(`
      do I have to show calories on the bottle
      is there a law about pack sizes
      do I need a list of ingredients
      what are the legal rules for printing on packs
      which certificates do I need to sell drinks
      do I need a food safety licence
      do you check labels
      what are the labelling regulations in Kenya
      what has to be on the label
      what must I print on the bottle
      which laws apply to packaging
      do I need nutrition information
      do I have to list ingredients and allergens
      is my label legal
      what are the rules for selling drinks in another country
      do I need a barcode
      what are the packaging taxes
      do I have to register my product
      do I need approval from the authorities
      requirements to export my drink`),
    services: lines(`
      how do you help drinks companies
      what is it that you do exactly
      what is your business about
      what is beverages africa
      what do you do
      What services do you offer?
      what can you help me with
      what do you offer
      what kind of company are you
      tell me about beverages africa
      who are you
      what does a packaging consultant do
      why should I hire a consultant
      how can your company help mine
      what support do you give
      what are you experts in`),
    sell: lines(`
      can you supply us with cans
      do you keep empty cans in stock
      I want to buy bottles
      do you have caps for sale
      what is the price of a carton of bottles
      do you sell bottles
      where can I buy glass bottles
      do you print cans
      can I buy cans from you
      do you supply bottles
      I want to purchase bottles
      where can I buy empty bottles
      sell me 5000 bottles
      do you manufacture cartons
      do you have bottles in stock
      I want to order cans from you
      can you deliver packaging to us`),
    new: lines(`
      we have never sold a drink before
      I want to turn my homemade drink into a business
      I am a farmer and want to bottle my fruit juice
      is my idea too early for you
      I am launching a new drink
      do you work with small brands
      im a startup
      I have an idea for a drink
      I have a recipe and want to sell it
      I want to start a drinks business
      we are a new company
      this is my first product
      we have not made anything yet
      I make juice at home and want to sell it in shops
      can you help a beginner
      we are just starting out
      I want to launch my own brand`),
    other: lines(`
      do you work with herbal tea
      can you help with a drink you do not list
      what about soup or sauce
      we make drinking yoghurt powder
      what about bottled water
      can you help with iced tea
      we sell drinking water
      what about mineral water
      do you help with tea
      our product is a powder
      my drink is not on the list
      we make a syrup
      what about porridge drinks
      I make a herbal drink`),
    choose: lines(`
      what should I put my drink in
      pick a container for me
      I am not sure which would suit us
      I cannot decide between formats
      what packaging would be right for me
      bottle can or carton
      how do I decide which pack to use
      which packaging should I use
      what is the best pack
      help me choose
      help me pick a pack
      I do not know which pack to use
      I am not sure what suits my drink
      what would you recommend
      which format is right for us
      which one should I go for
      what are my options
      what packaging do you suggest
      can you advise me on packaging`),
    contact: lines(`
      give me your number
      I would like to speak with somebody
      can I send you a message
      are you open on weekends
      what are your opening hours
      can I talk to someone
      what is your phone number
      whatsapp?
      I have a complaint
      what happens after I send an enquiry
      how do I reach you
      who do I write to
      can someone call me
      please call me back
      what is your email address
      is there a number I can ring
      I want to speak to a person
      can we arrange a meeting
      can we have a video call
      how do I get in touch with the team
      when will you reply to me`),
    where: lines(`
      do you help companies in other African countries
      where can I find your offices
      can I visit you
      where are you based
      do you work in Uganda
      where is your office
      which city are you in
      what is your address
      which countries do you cover
      do you have customers in other countries
      do you serve businesses in Ghana
      do you work across Africa
      do you work abroad
      can you come to our site in Nairobi
      are you a Kenyan company`),
    clients: lines(`
      do you have experience with breweries
      who have you worked for before
      do you have testimonials
      can I talk to one of your customers
      how many projects have you done
      how long have you been in business
      who do you work with
      do you have case studies
      which companies have you worked with
      which brands have you helped
      show me your previous work
      can I see past projects
      who are your customers
      do you have references
      can you prove your experience
      have you worked with any big brands
      do you have any reviews
      success stories`),
    artwork: lines(`
      do you have designers for the label
      can you draw the label for me
      who makes the artwork
      can you design my label
      can you design the label
      who designs the can
      do you do graphic design
      can you make my packaging look good
      who does the drawing for the label
      make us a logo
      I need a nice looking label
      do you do branding`),
    problem: lines(`
      the label falls off when it gets wet
      caps are loose on some bottles
      our cartons leak at the corners
      the bottles crack during filling
      the can tops do not seal
      our packs keep failing
      my cans are leaking
      why are my pouches swelling
      my bottles are leaking
      the caps come off
      our lids keep coming loose
      cans arrive dented
      bottles break on the way to the shop
      packs get damaged in transport
      the seal does not hold
      customers complain that the pack is damaged
      the cans are swelling
      labels are peeling off
      something went wrong with our packaging`),
    robot: lines(`
      are you a computer
      is this an automatic answer
      am I chatting with a real person
      are you a real person
      is this AI
      am I talking to a person
      is this a human
      are you a bot
      are you ChatGPT
      who am I chatting with
      is there a real person here
      are you a machine`),
    hotfill: lines(`
      which bottle can take hot juice
      will a plastic bottle melt if the juice is hot
      can the drink be filled while hot
      we fill our juice hot
      what does hot fill mean
      which packs can take hot liquid`),
    pasteurise: lines(`
      does my drink need pasteurising
      do I have to heat treat it
      what is pasteurisation
      can cans be pasteurised
      tunnel pasteuriser or flash pasteuriser`),
    closures: lines(`
      what lid should go on my bottle
      which cork is best for wine
      which cap should I use
      cork or screw cap
      what kind of lid is best
      crown cap or twist off
      can the bottle be closed again
      what closure for my bottle`),
    'glass-colour': lines(`
      why is beer sold in brown bottles
      which colour of glass is best
      does light spoil the drink
      does the colour of the bottle matter
      brown or clear bottle
      why are beer bottles brown
      is dark glass better
      does green glass protect the beer`),
    returnable: lines(`
      should customers bring back the empties
      can we use the same bottles again
      deposit on bottles
      should we take the bottles back
      can we wash bottles and use them again
      are refillable bottles worth it
      bottle return scheme
      customers bring back empty bottles`),
    aseptic: lines(`
      what does aseptic mean
      what is aseptic filling
      what is uht`),
    liner: lines(`
      what is the coating inside a can
      why do cans have a liner
      what is a can lining`),
    'pet-plastic': lines(`
      what is PET
      what does PET stand for
      what kind of plastic is PET
      what is a PET bottle`),
    jobs: lines(`
      are there any vacancies
      do you have openings
      can I apply for a position
      are you looking for staff
      is there an internship
      do you have any jobs
      are you hiring
      I want to work for you
      do you take interns
      can I send you my cv`),
    thanks: lines(`
      cheers
      that answers it
      brilliant thanks
      bye
      ok thank you
      thank you very much
      thanks that was helpful
      great that helps
      ok perfect
      that is all I needed
      goodbye`),
    hello: lines(`
      Hello there
      good morning
      hi there
      hello how are you
      hey`),
    '-': lines(`
      can we visit your factory
      who founded the company
      who is the owner
      learn to swim
      what is the exchange rate
      tell me something funny
      how far is the sun
      read my horoscope
      which computer should I get
      how do I bake a cake
      who wrote this book
      play music
      what is the best sports team
      where can I buy shoes
      how do I make money online
      can you write my essay
      what is your favourite colour
      tell me about history
      what is a black hole
      how do I learn English
      is this company a scam
      give me a recipe for soup
      how do I grow tomatoes
      when is the next public holiday
      fix my computer
      what is love
      how do I get a loan
      how much sugar is in my drink
      how many calories does it have
      how much alcohol is in it
      who won the game
      tell me a joke
      write a poem for me
      sing a song
      tell me a story
      what is the capital of a country
      what is the weather today
      will it rain
      what time is it
      what day is it
      how old are you
      do my homework
      what is two times three
      how do I fix my car
      sell me a phone
      best car to buy
      recommend a film
      recommend a restaurant
      what should I eat for dinner
      how do I cook rice
      how do I lose weight
      I feel sick
      book a flight for me
      book a hotel
      who is the president
      what do you think about politics
      what is bitcoin
      should I buy shares
      how do I reset my password
      my phone is broken
      translate this into another language
      who is the best football player
      how high is the mountain
      what is the meaning of life
      do you love me
      how do I get a visa`),
  };
})(globalThis);
