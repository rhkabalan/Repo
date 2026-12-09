#!/usr/bin/env node
// MADA store checker: which store websites open from this internet connection.
//
//   node check-stores.mjs            check every store from this connection
//   node check-stores.mjs compare    compare the US run with the Lebanon run
//
// Run it twice: once on normal US internet, once on a Lebanese connection
// (a Lebanese SIM's roaming data shared to the laptop as a hotspot, or any internet in Lebanon).
// Turn every VPN off. A store that opens from the US but not from Lebanon is blocked for Lebanon.
// Needs Node.js 18 or newer. Reads at most ~300 KB from each store, so ~100 MB of data in all.

import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const STORES = [
  ["Clothes", "Carter's", "https://www.carters.com"],
  ["Clothes", "OshKosh B'gosh", "https://www.oshkosh.com"],
  ["Clothes", "Gerber Childrenswear", "https://www.gerberchildrenswear.com"],
  ["Clothes", "Hanna Andersson", "https://www.hannaandersson.com"],
  ["Clothes", "Janie and Jack", "https://www.janieandjack.com"],
  ["Clothes", "The Children's Place", "https://www.childrensplace.com"],
  ["Clothes", "Burt's Bees Baby", "https://www.burtsbeesbaby.com"],
  ["Clothes", "Little Me", "https://www.littleme.com"],
  ["Clothes", "Kyte Baby", "https://kytebaby.com"],
  ["Clothes", "Primary", "https://www.primary.com"],
  ["Clothes", "Tea Collection", "https://www.teacollection.com"],
  ["Clothes", "Old Navy", "https://oldnavy.gap.com"],
  ["Clothes", "Gap (babyGap & Gap Kids)", "https://www.gap.com"],
  ["Clothes", "Ralph Lauren", "https://www.ralphlauren.com"],
  ["Clothes", "Tommy Hilfiger", "https://usa.tommy.com"],
  ["Clothes", "Calvin Klein", "https://www.calvinklein.us"],
  ["Clothes", "Michael Kors", "https://www.michaelkors.com"],
  ["Clothes", "Kate Spade", "https://www.katespade.com"],
  ["Clothes", "Tory Burch", "https://www.toryburch.com"],
  ["Clothes", "Hugo Boss", "https://www.hugoboss.com/us"],
  ["Clothes", "Lacoste", "https://www.lacoste.com/us"],
  ["Clothes", "Guess", "https://www.guess.com/us"],
  ["Clothes", "Levi's", "https://www.levi.com"],
  ["Clothes", "Banana Republic", "https://bananarepublic.gap.com"],
  ["Clothes", "J.Crew", "https://www.jcrew.com"],
  ["Clothes", "Abercrombie & Fitch", "https://www.abercrombie.com"],
  ["Clothes", "Hollister", "https://www.hollisterco.com"],
  ["Clothes", "American Eagle", "https://www.ae.com"],
  ["Clothes", "Free People", "https://www.freepeople.com"],
  ["Clothes", "Anthropologie", "https://www.anthropologie.com"],
  ["Clothes", "Aritzia", "https://www.aritzia.com/us"],
  ["Clothes", "SKIMS", "https://skims.com"],
  ["Clothes", "Victoria's Secret", "https://www.victoriassecret.com"],
  ["Clothes", "Zara", "https://www.zara.com/us"],
  ["Clothes", "H&M", "https://www2.hm.com/en_us"],
  ["Clothes", "Nike", "https://www.nike.com"],
  ["Clothes", "Lululemon", "https://shop.lululemon.com"],
  ["Clothes", "Alo Yoga", "https://www.aloyoga.com"],
  ["Clothes", "Under Armour", "https://www.underarmour.com"],
  ["Clothes", "Athleta", "https://athleta.gap.com"],
  ["Clothes", "Vuori", "https://vuoriclothing.com"],
  ["Clothes", "Gymshark", "https://www.gymshark.com"],
  ["Clothes", "Fabletics", "https://www.fabletics.com"],
  ["Clothes", "The North Face", "https://www.thenorthface.com"],
  ["Baby & Mom", "Tommee Tippee", "https://www.tommeetippee.com/en-us"],
  ["Baby & Mom", "MAM", "https://www.mambaby.com"],
  ["Baby & Mom", "Nuby", "https://www.nuby.com"],
  ["Baby & Mom", "NUK", "https://www.nuk-usa.com"],
  ["Baby & Mom", "Dr. Brown's", "https://www.drbrownsbaby.com"],
  ["Baby & Mom", "Philips Avent", "https://www.usa.philips.com/c-m-mo/philips-avent-baby-products"],
  ["Baby & Mom", "Comotomo", "https://comotomo.com"],
  ["Baby & Mom", "Munchkin", "https://www.munchkin.com"],
  ["Baby & Mom", "ezpz", "https://ezpzfun.com"],
  ["Baby & Mom", "Medela", "https://www.medela.us"],
  ["Baby & Mom", "Spectra", "https://www.spectrababyusa.com"],
  ["Baby & Mom", "Elvie", "https://www.elvie.com/en-us"],
  ["Baby & Mom", "Willow", "https://onewillow.com"],
  ["Baby & Mom", "Momcozy", "https://momcozy.com"],
  ["Baby & Mom", "Lansinoh", "https://lansinoh.com"],
  ["Baby & Mom", "Kindred Bravely", "https://www.kindredbravely.com"],
  ["Baby & Mom", "Chicco", "https://www.chiccousa.com"],
  ["Baby & Mom", "UPPAbaby", "https://uppababy.com"],
  ["Baby & Mom", "Graco", "https://www.gracobaby.com"],
  ["Baby & Mom", "Britax", "https://us.britax.com"],
  ["Baby & Mom", "Doona", "https://www.doona.com/en-us"],
  ["Baby & Mom", "Nuna", "https://nunababy.com/usa"],
  ["Baby & Mom", "Bugaboo", "https://www.bugaboo.com/us-en"],
  ["Baby & Mom", "Baby Jogger", "https://www.babyjogger.com"],
  ["Baby & Mom", "Evenflo", "https://www.evenflo.com"],
  ["Baby & Mom", "Maxi-Cosi", "https://maxicosi.com"],
  ["Baby & Mom", "Cybex", "https://www.cybex-online.com/en/us"],
  ["Baby & Mom", "Owlet", "https://owletcare.com"],
  ["Baby & Mom", "Nanit", "https://www.nanit.com"],
  ["Baby & Mom", "Hatch", "https://www.hatch.co"],
  ["Baby & Mom", "Baby Brezza", "https://babybrezza.com"],
  ["Baby & Mom", "Fisher-Price", "https://www.fisher-price.com"],
  ["Baby & Mom", "4moms", "https://www.4moms.com"],
  ["Baby & Mom", "Skip Hop", "https://www.skiphop.com"],
  ["Baby & Mom", "Ergobaby", "https://ergobaby.com"],
  ["Baby & Mom", "BabyBjörn", "https://www.babybjorn.com"],
  ["Baby & Mom", "HALO", "https://www.halosleep.com"],
  ["Baby & Mom", "Frida", "https://frida.com"],
  ["Baby & Mom", "Boppy", "https://www.boppy.com"],
  ["Baby & Mom", "Kickee Pants", "https://www.kickeepants.com"],
  ["Baby & Mom", "Magnetic Me", "https://magneticme.com"],
  ["Baby & Mom", "Johnson's Baby", "https://www.johnsonsbaby.com"],
  ["Baby & Mom", "Mustela", "https://www.mustelausa.com"],
  ["Baby & Mom", "Aveeno Baby", "https://www.aveeno.com"],
  ["Baby & Mom", "Pampers", "https://www.pampers.com"],
  ["Baby & Mom", "Huggies", "https://www.huggies.com"],
  ["Baby & Mom", "The Honest Company", "https://www.honest.com"],
  ["Baby & Mom", "buybuy BABY", "https://www.buybuybaby.com"],
  ["Baby & Mom", "Babylist", "https://www.babylist.com"],
  ["Baby & Mom", "Pottery Barn Kids", "https://www.potterybarnkids.com"],
  ["Shoes", "Jordan", "https://www.nike.com/jordan"],
  ["Shoes", "Adidas", "https://www.adidas.com/us"],
  ["Shoes", "New Balance", "https://www.newbalance.com"],
  ["Shoes", "ASICS", "https://www.asics.com/us/en-us"],
  ["Shoes", "Brooks", "https://www.brooksrunning.com"],
  ["Shoes", "Diadora", "https://www.diadora.com/en/us"],
  ["Shoes", "HOKA", "https://www.hoka.com"],
  ["Shoes", "K-Swiss", "https://www.kswiss.com"],
  ["Shoes", "Li-Ning", "https://www.lining.com"],
  ["Shoes", "On", "https://www.on.com/en-us"],
  ["Shoes", "Puma", "https://us.puma.com"],
  ["Shoes", "Reebok", "https://www.reebok.com"],
  ["Shoes", "Salomon", "https://www.salomon.com/en-us"],
  ["Shoes", "Saucony", "https://www.saucony.com"],
  ["Shoes", "Skechers", "https://www.skechers.com"],
  ["Shoes", "Topo Athletic", "https://www.topoathletic.com"],
  ["Shoes", "Vans", "https://www.vans.com"],
  ["Shoes", "Converse", "https://www.converse.com"],
  ["Shoes", "Aerosoles", "https://www.aerosoles.com"],
  ["Shoes", "Birkenstock", "https://www.birkenstock.com/us"],
  ["Shoes", "Camper", "https://www.camper.com/en_US"],
  ["Shoes", "Clarks", "https://www.clarksusa.com"],
  ["Shoes", "Crocs", "https://www.crocs.com"],
  ["Shoes", "Dr. Scholl's", "https://www.drschollsshoes.com"],
  ["Shoes", "FitFlop", "https://www.fitflop.com/us"],
  ["Shoes", "Havaianas", "https://us.havaianas.com"],
  ["Shoes", "Hey Dude", "https://www.heydude.com"],
  ["Shoes", "Hush Puppies", "https://www.hushpuppies.com"],
  ["Shoes", "OOFOS", "https://www.oofos.com"],
  ["Shoes", "Sanuk", "https://www.sanuk.com"],
  ["Shoes", "Sperry", "https://www.sperry.com"],
  ["Shoes", "Steve Madden", "https://www.stevemadden.com"],
  ["Shoes", "Teva", "https://www.teva.com"],
  ["Shoes", "TOMS", "https://www.toms.com"],
  ["Shoes", "Vessi", "https://vessi.com"],
  ["Shoes", "Bearpaw", "https://www.bearpaw.com"],
  ["Shoes", "Blundstone", "https://www.blundstone.com"],
  ["Shoes", "Bogs", "https://www.bogsfootwear.com"],
  ["Shoes", "Columbia", "https://www.columbia.com"],
  ["Shoes", "Dr. Martens", "https://www.drmartens.com/us/en"],
  ["Shoes", "Frye", "https://www.thefryecompany.com"],
  ["Shoes", "Helly Hansen", "https://www.hellyhansen.com/en_us"],
  ["Shoes", "Hunter", "https://www.hunterboots.com"],
  ["Shoes", "Kamik", "https://www.kamik.com"],
  ["Shoes", "KEEN", "https://www.keenfootwear.com"],
  ["Shoes", "Merrell", "https://www.merrell.com"],
  ["Shoes", "Olukai", "https://olukai.com"],
  ["Shoes", "Sorel", "https://www.sorel.com"],
  ["Shoes", "Timberland", "https://www.timberland.com"],
  ["Shoes", "UGG", "https://www.ugg.com"],
  ["Shoes", "Wolverine", "https://www.wolverine.com"],
  ["Shoes", "Badgley Mischka", "https://www.badgleymischka.com"],
  ["Shoes", "Cole Haan", "https://www.colehaan.com"],
  ["Shoes", "Florsheim", "https://www.florsheim.com"],
  ["Shoes", "Franco Sarto", "https://www.francosarto.com"],
  ["Shoes", "Johnston & Murphy", "https://www.johnstonmurphy.com"],
  ["Shoes", "Kenneth Cole", "https://www.kennethcole.com"],
  ["Shoes", "Naturalizer", "https://www.naturalizer.com"],
  ["Shoes", "Salvatore Ferragamo", "https://www.ferragamo.com/us"],
  ["Shoes", "Stacy Adams", "https://www.stacyadams.com"],
  ["Shoes", "Tod's", "https://www.tods.com/us-en"],
  ["Shoes", "Valentino", "https://www.valentino.com/en-us"],
  ["Shoes", "Coach", "https://www.coach.com"],
  ["Shoes", "Sam Edelman", "https://www.samedelman.com"],
  ["Shoes", "Stuart Weitzman", "https://www.stuartweitzman.com"],
  ["Shoes", "Vince Camuto", "https://www.vincecamuto.com"],
  ["Shoes", "Nine West", "https://www.ninewest.com"],
  ["Shoes", "Marc Fisher", "https://marcfisherfootwear.com"],
  ["Shoes", "Christian Louboutin", "https://us.christianlouboutin.com"],
  ["Shoes", "Jimmy Choo", "https://us.jimmychoo.com"],
  ["Shoes", "Stride Rite", "https://www.striderite.com"],
  ["Shoes", "See Kai Run", "https://www.seekairun.com"],
  ["Shoes", "Native Shoes", "https://www.nativeshoes.com"],
  ["Shoes", "Pediped", "https://www.pediped.com"],
  ["Shoes", "Foot Locker", "https://www.footlocker.com"],
  ["Shoes", "DSW", "https://www.dsw.com"],
  ["Shoes", "Famous Footwear", "https://www.famousfootwear.com"],
  ["Shoes", "Zappos", "https://www.zappos.com"],
  ["Makeup", "Dior Beauty", "https://www.dior.com/en_us/beauty"],
  ["Makeup", "Chanel Beauty", "https://www.chanel.com/us/makeup/"],
  ["Makeup", "Tom Ford Beauty", "https://www.tomfordbeauty.com"],
  ["Makeup", "Armani Beauty", "https://www.giorgioarmanibeauty-usa.com"],
  ["Makeup", "YSL Beauty", "https://www.yslbeautyus.com"],
  ["Makeup", "Valentino Beauty", "https://www.valentino-beauty.us"],
  ["Makeup", "Pat McGrath Labs", "https://www.patmcgrath.com"],
  ["Makeup", "Charlotte Tilbury", "https://www.charlottetilbury.com/us"],
  ["Makeup", "Westman Atelier", "https://www.westman-atelier.com"],
  ["Makeup", "Lancôme", "https://www.lancome-usa.com"],
  ["Makeup", "Estée Lauder", "https://www.esteelauder.com"],
  ["Makeup", "Hourglass", "https://www.hourglasscosmetics.com"],
  ["Makeup", "Rare Beauty", "https://www.rarebeauty.com"],
  ["Makeup", "Fenty Beauty", "https://fentybeauty.com"],
  ["Makeup", "Huda Beauty", "https://hudabeauty.com"],
  ["Makeup", "NARS", "https://www.narscosmetics.com"],
  ["Makeup", "Too Faced", "https://www.toofaced.com"],
  ["Makeup", "Tarte", "https://tartecosmetics.com"],
  ["Makeup", "Benefit Cosmetics", "https://www.benefitcosmetics.com"],
  ["Makeup", "Anastasia Beverly Hills", "https://www.anastasiabeverlyhills.com"],
  ["Makeup", "Urban Decay", "https://www.urbandecay.com"],
  ["Makeup", "MAC Cosmetics", "https://www.maccosmetics.com"],
  ["Makeup", "Milk Makeup", "https://milkmakeup.com"],
  ["Makeup", "Kosås", "https://kosas.com"],
  ["Makeup", "Haus Labs", "https://www.hauslabs.com"],
  ["Makeup", "Makeup by Mario", "https://www.makeupbymario.com"],
  ["Makeup", "ONE/SIZE", "https://onesizebeauty.com"],
  ["Makeup", "Kylie Cosmetics", "https://kyliecosmetics.com"],
  ["Makeup", "r.e.m. beauty", "https://rembeauty.com"],
  ["Makeup", "Bobbi Brown", "https://www.bobbibrowncosmetics.com"],
  ["Makeup", "Laura Mercier", "https://www.lauramercier.com"],
  ["Makeup", "Clinique", "https://www.clinique.com"],
  ["Makeup", "Smashbox", "https://www.smashbox.com"],
  ["Makeup", "IT Cosmetics", "https://www.itcosmetics.com"],
  ["Makeup", "Glossier", "https://www.glossier.com"],
  ["Makeup", "ILIA Beauty", "https://iliabeauty.com"],
  ["Makeup", "Sigma Beauty", "https://www.sigmabeauty.com"],
  ["Makeup", "Morphe", "https://www.morphe.com"],
  ["Makeup", "ColourPop", "https://colourpop.com"],
  ["Makeup", "KIKO Milano", "https://www.kikocosmetics.com"],
  ["Makeup", "Juvia's Place", "https://www.juviasplace.com"],
  ["Makeup", "Beauty Bakerie", "https://beautybakerie.com"],
  ["Makeup", "NYX Professional Makeup", "https://www.nyxcosmetics.com"],
  ["Makeup", "Maybelline New York", "https://www.maybelline.com"],
  ["Makeup", "L'Oréal Paris", "https://www.lorealparisusa.com"],
  ["Makeup", "Milani", "https://www.milanicosmetics.com"],
  ["Makeup", "essence", "https://www.essence.eu"],
  ["Makeup", "e.l.f. Cosmetics", "https://www.elfcosmetics.com"],
  ["Makeup", "Revlon", "https://www.revlon.com"],
  ["Makeup", "CoverGirl", "https://www.covergirl.com"],
  ["Makeup", "Physicians Formula", "https://www.physiciansformula.com"],
  ["Makeup", "wet n wild", "https://www.wetnwildbeauty.com"],
  ["Makeup", "Pacifica", "https://www.pacificabeauty.com"],
  ["Makeup", "Sephora", "https://www.sephora.com"],
  ["Makeup", "Ulta Beauty", "https://www.ulta.com"],
  ["Makeup", "Bath & Body Works", "https://www.bathandbodyworks.com"],
  ["Skincare", "La Mer", "https://www.cremedelamer.com"],
  ["Skincare", "SK-II", "https://www.sk-ii.com"],
  ["Skincare", "Dr. Barbara Sturm", "https://www.drsturm.com"],
  ["Skincare", "Augustinus Bader", "https://www.augustinusbader.com"],
  ["Skincare", "Sisley Paris", "https://www.sisley-paris.com"],
  ["Skincare", "Clé de Peau Beauté", "https://www.cledepeaubeaute.com"],
  ["Skincare", "Tatcha", "https://www.tatcha.com"],
  ["Skincare", "Drunk Elephant", "https://www.drunkelephant.com"],
  ["Skincare", "Summer Fridays", "https://www.summerfridays.com"],
  ["Skincare", "Glow Recipe", "https://www.glowrecipe.com"],
  ["Skincare", "Farmacy", "https://www.farmacybeauty.com"],
  ["Skincare", "Kiehl's", "https://www.kiehls.com"],
  ["Skincare", "Youth To The People", "https://www.youthtothepeople.com"],
  ["Skincare", "Ole Henriksen", "https://www.olehenriksen.com"],
  ["Skincare", "Biossance", "https://www.biossance.com"],
  ["Skincare", "Peter Thomas Roth", "https://www.peterthomasroth.com"],
  ["Skincare", "Sunday Riley", "https://www.sundayriley.com"],
  ["Skincare", "rhode", "https://www.rhodeskin.com"],
  ["Skincare", "Saie", "https://www.saiehello.com"],
  ["Skincare", "ILIA", "https://www.iliabeauty.com"],
  ["Skincare", "Dieux", "https://www.dieuxskin.com"],
  ["Skincare", "Fresh", "https://www.fresh.com"],
  ["Skincare", "Origins", "https://www.origins.com"],
  ["Skincare", "Kate Somerville", "https://www.katesomerville.com"],
  ["Skincare", "La Roche-Posay", "https://www.laroche-posay.us"],
  ["Skincare", "CeraVe", "https://www.cerave.com"],
  ["Skincare", "Paula's Choice", "https://www.paulaschoice.com"],
  ["Skincare", "SkinCeuticals", "https://www.skinceuticals.com"],
  ["Skincare", "Dermalogica", "https://www.dermalogica.com"],
  ["Skincare", "Murad", "https://www.murad.com"],
  ["Skincare", "First Aid Beauty", "https://www.firstaidbeauty.com"],
  ["Skincare", "Avène", "https://www.aveneusa.com"],
  ["Skincare", "Vichy", "https://www.vichyusa.com"],
  ["Skincare", "Eucerin", "https://www.eucerinus.com"],
  ["Skincare", "The INKEY List", "https://www.theinkeylist.com"],
  ["Skincare", "The Ordinary", "https://theordinary.com"],
  ["Skincare", "BYOMA", "https://www.byoma.com"],
  ["Skincare", "Good Molecules", "https://www.goodmolecules.com"],
  ["Skincare", "Neutrogena", "https://www.neutrogena.com"],
  ["Skincare", "Cetaphil", "https://www.cetaphil.com"],
  ["Skincare", "Differin", "https://www.differin.com"],
  ["Skincare", "Versed", "https://www.versedskin.com"],
  ["Skincare", "Hero Cosmetics", "https://www.herocosmetics.us"],
  ["Skincare", "COSRX", "https://www.cosrx.com"],
  ["Skincare", "Beauty of Joseon", "https://beautyofjoseon.com"],
  ["Skincare", "Anua", "https://anua.us"],
  ["Skincare", "Laneige", "https://us.laneige.com"],
  ["Skincare", "innisfree", "https://us.innisfree.com"],
  ["Skincare", "Dr.Jart+", "https://www.drjart.com"],
  ["Skincare", "medicube", "https://medicube.us"],
  ["Skincare", "Round Lab", "https://roundlab.us"],
  ["Skincare", "Torriden", "https://torriden.us"],
  ["Skincare", "SKIN1004", "https://skin1004.com"],
  ["Skincare", "mixsoon", "https://mixsoon.us"],
  ["Skincare", "Haruharu Wonder", "https://haruharuwonder.com"],
  ["Skincare", "Sulwhasoo", "https://us.sulwhasoo.com"],
  ["Skincare", "HERA", "https://www.hera.com"],
  ["Skincare", "Peach Slices", "https://peachslices.com"],
  ["Skincare", "belif", "https://www.belifusa.com"],
  ["Skincare", "Isntree", "https://isntree.com"],
  ["Skincare", "Mary & May", "https://marynmay.com"],
  ["Skincare", "Purito Seoul", "https://purito.com"],
  ["Skincare", "Aestura", "https://www.aestura.com"],
  ["Skincare", "Illiyoon", "https://www.illiyoon.com"],
  ["Skincare", "Pyunkang Yul", "https://pyunkangyul.com"],
  ["Skincare", "Abib", "https://abib.com"],
  ["Skincare", "ma:nyo", "https://manyo.us"],
  ["Skincare", "Some By Mi", "https://somebymi.com"],
  ["Skincare", "Klairs", "https://www.klairscosmetics.com"],
  ["Skincare", "Banila Co", "https://www.banilausa.com"],
  ["Fragrance", "Jo Malone London", "https://www.jomalone.com"],
  ["Fragrance", "Le Labo", "https://www.lelabofragrances.com"],
  ["Fragrance", "Byredo", "https://www.byredo.com/us_en"],
  ["Fragrance", "Diptyque", "https://us.diptyqueparis.com/en-us"],
  ["Fragrance", "Maison Francis Kurkdjian", "https://www.franciskurkdjian.com/us-en/"],
  ["Fragrance", "Creed", "https://www.creedfragrance.com"],
  ["Fragrance", "Maison Margiela Replica", "https://www.maisonmargiela-fragrances.us"],
  ["Fragrance", "Kayali", "https://us.kayali.com"],
  ["Fragrance", "Sol de Janeiro", "https://soldejaneiro.com"],
  ["Fragrance", "Phlur", "https://phlur.com"],
  ["Fragrance", "Perfumania", "https://perfumania.com"],
  ["Fragrance", "FragranceNet", "https://www.fragrancenet.com"],
  ["Accessories", "Pandora", "https://us.pandora.net"],
  ["Accessories", "Swarovski", "https://www.swarovski.com"],
  ["Accessories", "Fossil", "https://www.fossil.com"],
  ["Accessories", "Ray-Ban", "https://www.ray-ban.com"],
  ["Accessories", "Sunglass Hut", "https://www.sunglasshut.com"],
  ["Accessories", "Tiffany & Co.", "https://www.tiffany.com"],
  ["Accessories", "Claire's", "https://www.claires.com"],
  ["Accessories", "Oakley", "https://www.oakley.com"],
  ["Accessories", "Daniel Wellington", "https://www.danielwellington.com/us"],
  ["Accessories", "Kendra Scott", "https://www.kendrascott.com"],
  ["Accessories", "Mejuri", "https://mejuri.com"],
  ["Bags", "Kate Spade Outlet", "https://www.katespadeoutlet.com"],
  ["Bags", "Coach Outlet", "https://www.coachoutlet.com"],
  ["Bags", "Marc Jacobs", "https://www.marcjacobs.com"],
  ["Bags", "Longchamp", "https://www.longchamp.com/us/en"],
  ["Bags", "Furla", "https://www.furla.com/us"],
  ["Bags", "Rebecca Minkoff", "https://www.rebeccaminkoff.com"],
  ["Bags", "DKNY", "https://www.dkny.com"],
  ["Bags", "Vera Bradley", "https://www.verabradley.com"],
  ["Bags", "Louis Vuitton", "https://us.louisvuitton.com"],
  ["Bags", "Gucci", "https://www.gucci.com/us"],
  ["Bags", "Prada", "https://www.prada.com/us"],
  ["Bags", "Saint Laurent", "https://www.ysl.com/en-us"],
  ["Bags", "Bottega Veneta", "https://www.bottegaveneta.com/en-us"],
  ["Bags", "Fendi", "https://www.fendi.com/us-en"],
  ["Bags", "Tumi", "https://www.tumi.com"],
  ["Bags", "Samsonite", "https://shop.samsonite.com"],
  ["Bags", "Away", "https://www.awaytravel.com"],
  ["Bags", "Béis", "https://beistravel.com"],
  ["Bags", "Calpak", "https://www.calpaktravel.com"],
  ["Bags", "Herschel", "https://herschel.com"],
  ["Bags", "JanSport", "https://www.jansport.com"],
  ["Bags", "Fjällräven", "https://www.fjallraven.com/us"],
  ["Bags", "Kipling", "https://www.kipling-usa.com"],
  ["Tech & Home", "Best Buy", "https://www.bestbuy.com"],
  ["Tech & Home", "Newegg", "https://www.newegg.com"],
  ["Tech & Home", "Apple", "https://www.apple.com"],
  ["Tech & Home", "Samsung", "https://www.samsung.com/us"],
  ["Tech & Home", "Sony", "https://electronics.sony.com"],
  ["Tech & Home", "Bose", "https://www.bose.com"],
  ["Tech & Home", "JBL", "https://www.jbl.com"],
  ["Tech & Home", "Beats", "https://www.beatsbydre.com"],
  ["Tech & Home", "Logitech", "https://www.logitech.com/en-us"],
  ["Tech & Home", "Anker", "https://www.anker.com"],
  ["Tech & Home", "Dell", "https://www.dell.com/en-us"],
  ["Tech & Home", "HP", "https://www.hp.com/us-en"],
  ["Tech & Home", "Lenovo", "https://www.lenovo.com/us"],
  ["Tech & Home", "Nintendo", "https://www.nintendo.com/us"],
  ["Tech & Home", "PlayStation", "https://direct.playstation.com"],
  ["Tech & Home", "Garmin", "https://www.garmin.com/en-US"],
  ["Tech & Home", "Dyson", "https://www.dyson.com"],
  ["Tech & Home", "Ninja", "https://www.ninjakitchen.com"],
  ["Tech & Home", "Shark", "https://www.sharkclean.com"],
  ["Tech & Home", "KitchenAid", "https://www.kitchenaid.com"],
  ["Tech & Home", "Keurig", "https://www.keurig.com"],
  ["Tech & Home", "Nespresso", "https://www.nespresso.com/us"],
  ["Tech & Home", "Le Creuset", "https://www.lecreuset.com"],
  ["Tech & Home", "Stanley", "https://www.stanley1913.com"],
  ["Tech & Home", "YETI", "https://www.yeti.com"],
  ["Tech & Home", "Owala", "https://owalalife.com"],
  ["Tech & Home", "Williams Sonoma", "https://www.williams-sonoma.com"],
  ["Tech & Home", "Pottery Barn", "https://www.potterybarn.com"],
  ["Tech & Home", "Crate & Barrel", "https://www.crateandbarrel.com"],
  ["Tech & Home", "West Elm", "https://www.westelm.com"],
  ["Tech & Home", "Wayfair", "https://www.wayfair.com"],
  ["Tech & Home", "The Home Depot", "https://www.homedepot.com"],
  ["Tech & Home", "Lowe's", "https://www.lowes.com"],
  ["Tech & Home", "Ace Hardware", "https://www.acehardware.com"],
  ["Tech & Home", "DeWalt", "https://www.dewalt.com"],
  ["Tech & Home", "Ring", "https://ring.com"],
  ["Tech & Home", "Philips Hue", "https://www.philips-hue.com/en-us"],
  ["General retail", "Target", "https://www.target.com"],
  ["General retail", "Kohl's", "https://www.kohls.com"],
  ["General retail", "T.J. Maxx", "https://tjmaxx.tjx.com"],
  ["General retail", "Dick's Sporting Goods", "https://www.dickssportinggoods.com"]
];

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const BLOCK_TEXT = [
  /access denied/i, /request blocked/i, /you don't have permission to access/i,
  /not available in your (country|region|location)/i, /unavailable in your (country|region)/i,
  /attention required/i, /pardon our interruption/i, /are you a (human|robot)/i,
  /verify you are human/i, /captcha/i, /forbidden/i,
];
const COUNTRY_TEXT = [/select (your )?(country|region|location)/i, /choose (your )?(country|region)/i, /ship to:/i];
const LIMIT = 300_000;
const CONCURRENCY = 6;

const root = (host) => host.replace(/^www\d?\./, "").split(".").slice(-2).join(".");

async function country() {
  for (const url of ["https://ipinfo.io/json", "https://ipapi.co/json/"]) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      const j = await r.json();
      return { country: j.country || j.country_code, city: j.city, org: j.org };
    } catch {}
  }
  return { country: "unknown" };
}

async function readSome(res) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  while (text.length < LIMIT) {
    const { done, value } = await reader.read();
    if (done) break;
    text += dec.decode(value, { stream: true });
  }
  reader.cancel().catch(() => {});
  return text;
}

async function check([category, name, url]) {
  const start = new URL(url);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(25_000),
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml", "accept-language": "en-US,en;q=0.9" },
    });
    const final = new URL(res.url || url);
    const body = await readSome(res);
    const title = (body.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "").trim().replace(/\s+/g, " ").slice(0, 80);
    let result = "open";
    let note = "";
    if ([401, 403, 451].includes(res.status) || res.status >= 500) { result = "blocked"; note = `HTTP ${res.status}`; }
    else if (res.status >= 400) { result = "error"; note = `HTTP ${res.status}`; }
    else if (root(final.hostname) !== root(start.hostname)) { result = "redirect"; note = `sent to ${final.hostname}`; }
    else if (/\/(intl|international|en-(ae|lb|sa|qa|kw)|ae|lb|me|mena)(\/|$)/i.test(final.pathname) || /(^|\.)(ae|lb|me)\./i.test(final.hostname)) {
      result = "redirect"; note = `sent to ${final.hostname}${final.pathname}`;
    }
    else if (BLOCK_TEXT.some((re) => re.test(title) || re.test(body.slice(0, 20_000)))) { result = "blocked"; note = `page says: ${title || "blocked"}`; }
    else if (COUNTRY_TEXT.some((re) => re.test(title))) { result = "country page"; note = title; }
    return { category, name, url, result, status: res.status, final: final.href, title, note };
  } catch (e) {
    const msg = e.name === "TimeoutError" ? "no answer in 25 s" : (e.cause?.code || e.message);
    return { category, name, url, result: "blocked", status: 0, final: "", title: "", note: msg };
  }
}

async function run() {
  const where = await country();
  console.log(`\nChecking ${STORES.length} stores from: ${where.country}${where.city ? ` (${where.city})` : ""}${where.org ? `, ${where.org}` : ""}\n`);
  const results = [];
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < STORES.length) {
      const s = STORES[next++];
      const r = await check(s);
      results.push(r);
      done++;
      const mark = { open: "ok     ", redirect: "REDIR  ", "country page": "COUNTRY", blocked: "BLOCKED", error: "ERROR  " }[r.result];
      console.log(`${String(done).padStart(3)}/${STORES.length} ${mark} ${r.name}${r.note ? `  (${r.note})` : ""}`);
    }
  }));
  results.sort((a, b) => STORES.findIndex((s) => s[2] === a.url) - STORES.findIndex((s) => s[2] === b.url));
  const tag = (where.country || "unknown").toUpperCase();
  writeFileSync(`results-${tag}.json`, JSON.stringify({ where, at: new Date().toISOString(), results }, null, 2));
  const counts = {};
  for (const r of results) counts[r.result] = (counts[r.result] || 0) + 1;
  console.log(`\nDone from ${tag}:`, counts);
  console.log(`Saved results-${tag}.json`);
  if (tag === "US") console.log("Next: connect to a Lebanese connection, run this again, then run: node check-stores.mjs compare");
  else console.log("If you also have results-US.json, run: node check-stores.mjs compare");
}

function compare() {
  const files = readdirSync(".").filter((f) => /^results-[A-Z]+\.json$/.test(f));
  const us = files.includes("results-US.json") ? JSON.parse(readFileSync("results-US.json", "utf8")) : null;
  const lbFile = files.includes("results-LB.json") ? "results-LB.json" : files.find((f) => f !== "results-US.json");
  if (!lbFile) { console.log("No Lebanon results yet (results-LB.json)."); return; }
  const lb = JSON.parse(readFileSync(lbFile, "utf8"));
  const usBy = new Map((us?.results || []).map((r) => [r.url, r]));
  const rows = [["Category", "Store", "From Lebanon", "From the US", "Verdict", "Details", "Link"]];
  const verdicts = {};
  for (const r of lb.results) {
    const u = usBy.get(r.url);
    let verdict;
    if (r.result === "open") verdict = "Opens in Lebanon";
    else if (!u) verdict = "Doesn't open in Lebanon (no US run to compare)";
    else if (u.result === "open") verdict = r.result === "redirect" || r.result === "country page" ? "Lebanon is sent elsewhere" : "Blocked for Lebanon";
    else verdict = "Unclear: also fails from the US (bot check), test by hand";
    verdicts[verdict] = (verdicts[verdict] || 0) + 1;
    rows.push([r.category, r.name, r.result, u?.result || "-", verdict, r.note, r.url]);
  }
  const csv = rows.map((row) => row.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  writeFileSync("store-report.csv", csv);
  console.log(`\nLebanon run: ${lbFile} (${lb.where.country}), US run: ${us ? "results-US.json" : "none"}\n`);
  for (const [v, n] of Object.entries(verdicts)) console.log(`${String(n).padStart(4)}  ${v}`);
  console.log("\nNot opening in Lebanon:");
  for (const row of rows.slice(1)) if (row[4] !== "Opens in Lebanon") console.log(`  - ${row[1]} (${row[0]}): ${row[4]}${row[5] ? `, ${row[5]}` : ""}`);
  console.log("\nSaved store-report.csv (opens in Excel / Numbers / Google Sheets). Send it to Claude.");
}

process.argv[2] === "compare" ? compare() : run();
