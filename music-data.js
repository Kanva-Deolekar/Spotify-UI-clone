// Catalog metadata is separate from the player. Only the files shipped in songs/ have audio sources.
const artwork = [
    'Assets/chikiri.jpeg', 'Assets/FindingHer.jpeg', 'Assets/globetrotter.jpeg',
    'Assets/Thalapathey.jpeg', 'Assets/sahiba.jpg', 'Assets/powerhouse.jpg',
    'Assets/kilye.jpg', 'Assets/khayal.jpeg', 'Assets/jhoom.jpg'
];

const makeSong = (id, title, artist, album, duration, genre, year, cover, audioSrc = null) => ({
    id, title, artist, album, cover, audioSrc, duration, genre, year
});

const songs = [
    makeSong('kilye', 'Kilye Kilye', 'S. Janaki, Ilaiyaraaja & The Independeners', 'Kilye Kilye', 90, 'Tamil', 2025, 'Assets/kilye.jpg', 'songs/Kilye.mp3'),
    makeSong('powerhouse', 'Powerhouse', 'Arivu', 'Powerhouse', 209, 'Tamil', 2024, 'Assets/powerhouse.jpg', 'songs/powerhouse.mp3'),
    makeSong('sahiba', 'Sahiba', 'Aditya Rikhari', 'Sahiba', 183, 'Indie pop', 2024, 'Assets/sahiba.jpg', 'songs/sahiba.mp3'),
    makeSong('chikiri', 'Chikiri Chikiri', 'A. R. Rahman, Mohit Chauhan & Balaji', 'Peddi', 272, 'Telugu', 2025, 'Assets/chikiri.jpeg', 'songs/Chikiri chikiri.mp3'),
    makeSong('thalapathy-kacheri', 'Thalapathy Kacheri', 'Anirudh Ravichander, Thalapathy Vijay & Arivu', 'Jana Nayagan', 201, 'Tamil', 2025, 'Assets/Thalapathey.jpeg', 'songs/Thalapathey Kacheri.mp3'),
    makeSong('finding-her', 'Finding Her', 'Kushagra, Bharath & Saaheal', 'Finding Her', 207, 'Indie pop', 2024, 'Assets/FindingHer.jpeg', 'songs/findingher.mp3'),
    makeSong('khayal', 'Khayaal', 'Talwiinder & NDS', 'Khayaal', 162, 'Punjabi pop', 2024, 'Assets/khayal.jpeg', 'songs/Khayal.mp3'),
    makeSong('globetrotter', 'GlobeTrotter', 'Shruti Haasan, Kaala Bhairava & M. M. Keeravani', 'GlobeTrotter', 217, 'Telugu', 2025, 'Assets/globetrotter.jpeg', 'songs/GlobeTrotter.mp3'),
    makeSong('jhoom-sharaabi', 'Jhoom Sharaabi', 'Yo Yo Honey Singh, Athar Hayat & Sameer Hayat', 'Jhoom Sharaabi', 254, 'Hindi pop', 2025, 'Assets/jhoom.jpg', 'songs/Jhoom Sharabhi.mp3'),
    makeSong('blinding-lights', 'Blinding Lights', 'The Weeknd', 'After Hours', 200, 'Pop', 2019, artwork[0]),
    makeSong('shape-of-you', 'Shape of You', 'Ed Sheeran', '÷ (Divide)', 234, 'Pop', 2017, artwork[1]),
    makeSong('as-it-was', 'As It Was', 'Harry Styles', "Harry's House", 167, 'Pop', 2022, artwork[2]),
    makeSong('flowers', 'Flowers', 'Miley Cyrus', 'Endless Summer Vacation', 200, 'Pop', 2023, artwork[3]),
    makeSong('espresso', 'Espresso', 'Sabrina Carpenter', 'Short n’ Sweet', 175, 'Pop', 2024, artwork[4]),
    makeSong('levitating', 'Levitating', 'Dua Lipa', 'Future Nostalgia', 203, 'Dance-pop', 2020, artwork[5]),
    makeSong('cruel-summer', 'Cruel Summer', 'Taylor Swift', 'Lover', 178, 'Pop', 2019, artwork[6]),
    makeSong('perfect', 'Perfect', 'Ed Sheeran', '÷ (Divide)', 263, 'Pop', 2017, artwork[7]),
    makeSong('someone-like-you', 'Someone Like You', 'Adele', '21', 285, 'Pop', 2011, artwork[8]),
    makeSong('stay', 'Stay', 'The Kid LAROI & Justin Bieber', 'F*CK LOVE 3: OVER YOU', 141, 'Pop', 2021, artwork[0]),
    makeSong('sunflower', 'Sunflower', 'Post Malone & Swae Lee', 'Spider-Man: Into the Spider-Verse', 158, 'Pop rap', 2018, artwork[1]),
    makeSong('starboy', 'Starboy', 'The Weeknd & Daft Punk', 'Starboy', 230, 'Pop', 2016, artwork[2]),
    makeSong('die-with-a-smile', 'Die With A Smile', 'Lady Gaga & Bruno Mars', 'Die With A Smile', 251, 'Pop', 2024, artwork[3]),
    makeSong('birds-of-a-feather', 'BIRDS OF A FEATHER', 'Billie Eilish', 'HIT ME HARD AND SOFT', 210, 'Alternative pop', 2024, artwork[4]),
    makeSong('believer', 'Believer', 'Imagine Dragons', 'Evolve', 204, 'Alternative', 2017, artwork[5]),
    makeSong('thunder', 'Thunder', 'Imagine Dragons', 'Evolve', 187, 'Alternative', 2017, artwork[6]),
    makeSong('counting-stars', 'Counting Stars', 'OneRepublic', 'Native', 257, 'Pop rock', 2013, artwork[7]),
    makeSong('kesariya', 'Kesariya', 'Pritam, Arijit Singh & Amitabh Bhattacharya', 'Brahmāstra', 268, 'Bollywood', 2022, artwork[8]),
    makeSong('apna-bana-le', 'Apna Bana Le', 'Sachin-Jigar & Arijit Singh', 'Bhediya', 261, 'Bollywood', 2022, artwork[0]),
    makeSong('chaleya', 'Chaleya', 'Anirudh Ravichander, Arijit Singh & Shilpa Rao', 'Jawan', 200, 'Bollywood', 2023, artwork[1]),
    makeSong('tum-hi-ho', 'Tum Hi Ho', 'Mithoon & Arijit Singh', 'Aashiqui 2', 262, 'Bollywood', 2013, artwork[2]),
    makeSong('channa-mereya', 'Channa Mereya', 'Pritam & Arijit Singh', 'Ae Dil Hai Mushkil', 289, 'Bollywood', 2016, artwork[3]),
    makeSong('ghungroo', 'Ghungroo', 'Vishal-Shekhar, Arijit Singh & Shilpa Rao', 'War', 301, 'Bollywood', 2019, artwork[4]),
    makeSong('heeriye', 'Heeriye', 'Jasleen Royal & Arijit Singh', 'Heeriye', 194, 'Indie pop', 2023, artwork[5]),
    makeSong('pasoori', 'Pasoori', 'Shae Gill & Ali Sethi', 'Coke Studio Season 14', 215, 'South Asian pop', 2022, artwork[6]),
    makeSong('naatu-naatu', 'Naatu Naatu', 'M. M. Keeravani, Rahul Sipligunj & Kaala Bhairava', 'RRR', 218, 'Telugu', 2021, artwork[7]),
    makeSong('srivalli', 'Srivalli', 'Devi Sri Prasad & Sid Sriram', 'Pushpa: The Rise', 224, 'Telugu', 2021, artwork[8]),
    makeSong('kolaveri-di', 'Why This Kolaveri Di', 'Anirudh Ravichander & Dhanush', '3', 249, 'Tamil', 2011, artwork[0]),
    makeSong('vaathi-coming', 'Vaathi Coming', 'Anirudh Ravichander & Gana Balachandar', 'Master', 190, 'Tamil', 2021, artwork[1]),
    makeSong('arabic-kuthu', 'Arabic Kuthu', 'Anirudh Ravichander & Jonita Gandhi', 'Beast', 271, 'Tamil', 2022, artwork[2]),
    makeSong('oo-antava', 'Oo Antava Oo Oo Antava', 'Devi Sri Prasad & Indravathi Chauhan', 'Pushpa: The Rise', 205, 'Telugu', 2021, artwork[3]),
    makeSong('butta-bomma', 'Butta Bomma', 'Armaan Malik & Thaman S', 'Ala Vaikunthapurramuloo', 211, 'Telugu', 2020, artwork[4]),
    makeSong('maan-meri-jaan', 'Maan Meri Jaan', 'King', 'Champagne Talk', 194, 'Indian pop', 2022, artwork[5]),
    makeSong('raataan-lambiyan', 'Raataan Lambiyan', 'Tanishk Bagchi, Jubin Nautiyal & Asees Kaur', 'Shershaah', 230, 'Bollywood', 2021, artwork[6]),
    makeSong('tere-vaaste', 'Tere Vaaste', 'Sachin-Jigar, Varun Jain, Shadab Faridi & Altamash Faridi', 'Zara Hatke Zara Bachke', 213, 'Bollywood', 2023, artwork[7]),
    makeSong('aaj-ki-raat', 'Aaj Ki Raat', 'Sachin-Jigar, Madhubanti Bagchi & Divya Kumar', 'Stree 2', 218, 'Bollywood', 2024, artwork[8]),
    makeSong('tauba-tauba', 'Tauba Tauba', 'Karan Aujla', 'Bad Newz', 217, 'Punjabi pop', 2024, artwork[0]),
    makeSong('genda-phool', 'Genda Phool', 'Badshah & Payal Dev', 'Genda Phool', 179, 'Indian pop', 2020, artwork[1]),
    makeSong('lehanga', 'Lehanga', 'Jass Manak', 'Age 19', 203, 'Punjabi pop', 2019, artwork[2]),
    makeSong('excuses', 'Excuses', 'AP Dhillon, Gurinder Gill & Intense', 'Excuses', 176, 'Punjabi pop', 2021, artwork[3]),
    makeSong('dynamite', 'Dynamite', 'BTS', 'BE', 199, 'K-pop', 2020, artwork[4]),
    makeSong('cheap-thrills', 'Cheap Thrills', 'Sia', 'This Is Acting', 212, 'Pop', 2016, artwork[5]),
    makeSong('dont-start-now', "Don't Start Now", 'Dua Lipa', 'Future Nostalgia', 183, 'Dance-pop', 2019, artwork[6])
];

const artists = [
    { name: 'Arijit Singh', image: artwork[0], songIds: ['kesariya', 'apna-bana-le', 'chaleya', 'tum-hi-ho', 'channa-mereya', 'ghungroo'] },
    { name: 'Anirudh Ravichander', image: artwork[3], songIds: ['thalapathy-kacheri', 'chaleya', 'kolaveri-di', 'vaathi-coming', 'arabic-kuthu'] },
    { name: 'The Weeknd', image: artwork[1], songIds: ['blinding-lights', 'starboy'] },
    { name: 'Taylor Swift', image: artwork[6], songIds: ['cruel-summer'] },
    { name: 'Ed Sheeran', image: artwork[7], songIds: ['shape-of-you', 'perfect'] },
    { name: 'Dua Lipa', image: artwork[5], songIds: ['levitating', 'dont-start-now'] },
    { name: 'A. R. Rahman', image: artwork[2], songIds: ['chikiri'] },
    { name: 'Shreya Ghoshal', image: artwork[8], songIds: ['kesariya'] },
    { name: 'AP Dhillon', image: artwork[3], songIds: ['excuses'] },
    { name: 'Karan Aujla', image: artwork[0], songIds: ['tauba-tauba'] },
    { name: 'Imagine Dragons', image: artwork[5], songIds: ['believer', 'thunder'] },
    { name: 'Billie Eilish', image: artwork[4], songIds: ['birds-of-a-feather'] },
    { name: 'Sabrina Carpenter', image: artwork[4], songIds: ['espresso'] },
    { name: 'M. M. Keeravani', image: artwork[7], songIds: ['globetrotter', 'naatu-naatu'] },
    { name: 'Aditya Rikhari', image: artwork[4], songIds: ['sahiba'] }
];

const albums = [
    { title: 'After Hours', artist: 'The Weeknd', year: 2020, cover: artwork[0], songIds: ['blinding-lights', 'starboy'] },
    { title: 'Future Nostalgia', artist: 'Dua Lipa', year: 2020, cover: artwork[5], songIds: ['levitating', 'dont-start-now'] },
    { title: '÷ (Divide)', artist: 'Ed Sheeran', year: 2017, cover: artwork[7], songIds: ['shape-of-you', 'perfect'] },
    { title: 'Harry’s House', artist: 'Harry Styles', year: 2022, cover: artwork[2], songIds: ['as-it-was'] },
    { title: 'Endless Summer Vacation', artist: 'Miley Cyrus', year: 2023, cover: artwork[3], songIds: ['flowers'] },
    { title: 'Short n’ Sweet', artist: 'Sabrina Carpenter', year: 2024, cover: artwork[4], songIds: ['espresso'] },
    { title: 'Lover', artist: 'Taylor Swift', year: 2019, cover: artwork[6], songIds: ['cruel-summer'] },
    { title: '21', artist: 'Adele', year: 2011, cover: artwork[8], songIds: ['someone-like-you'] },
    { title: 'Evolve', artist: 'Imagine Dragons', year: 2017, cover: artwork[5], songIds: ['believer', 'thunder'] },
    { title: 'Brahmāstra', artist: 'Pritam', year: 2022, cover: artwork[8], songIds: ['kesariya'] },
    { title: 'Jawan', artist: 'Anirudh Ravichander', year: 2023, cover: artwork[1], songIds: ['chaleya'] },
    { title: 'Pushpa: The Rise', artist: 'Devi Sri Prasad', year: 2021, cover: artwork[8], songIds: ['srivalli', 'oo-antava'] },
    { title: 'RRR', artist: 'M. M. Keeravani', year: 2022, cover: artwork[7], songIds: ['naatu-naatu'] },
    { title: 'Shershaah', artist: 'Tanishk Bagchi', year: 2021, cover: artwork[6], songIds: ['raataan-lambiyan'] },
    { title: 'Coke Studio Season 14', artist: 'Various artists', year: 2022, cover: artwork[6], songIds: ['pasoori'] }
];

const curatedPlaylists = [
    { name: 'Today’s Top Hits', description: 'The songs everyone has on repeat.', songIds: ['espresso', 'flowers', 'blinding-lights', 'as-it-was', 'birds-of-a-feather'] },
    { name: 'Global Top 50', description: 'Big sounds from around the world.', songIds: ['blinding-lights', 'shape-of-you', 'levitating', 'sunflower', 'die-with-a-smile'] },
    { name: 'Bollywood Butter', description: 'Fresh and timeless Hindi favorites.', songIds: ['kesariya', 'apna-bana-le', 'chaleya', 'tum-hi-ho', 'channa-mereya'] },
    { name: 'Tamil Hits', description: 'Tamil tracks on everyone’s playlist.', songIds: ['thalapathy-kacheri', 'vaathi-coming', 'arabic-kuthu', 'kolaveri-di', 'powerhouse'] },
    { name: 'Punjabi 101', description: 'Punjabi pop, old and new.', songIds: ['tauba-tauba', 'lehanga', 'excuses', 'pasoori', 'khayal'] },
    { name: 'Pop Right Now', description: 'Big hooks, bright choruses.', songIds: ['espresso', 'flowers', 'cruel-summer', 'levitating', 'dynamite'] },
    { name: 'Indie India', description: 'Independent voices from home.', songIds: ['sahiba', 'finding-her', 'heeriye', 'maan-meri-jaan', 'khayal'] },
    { name: 'Dance Party', description: 'Keep the good energy going.', songIds: ['levitating', 'dont-start-now', 'arabic-kuthu', 'genda-phool', 'dynamite'] },
    { name: 'The 2010s', description: 'A decade of instant favorites.', songIds: ['shape-of-you', 'counting-stars', 'starboy', 'perfect', 'cheap-thrills'] },
    { name: 'Fresh Finds', description: 'New sounds for your next favorite.', songIds: ['espresso', 'aaj-ki-raat', 'tauba-tauba', 'chikiri', 'globetrotter'] }
];

const moodPlaylists = [
    { name: 'Feel-good morning', description: 'A lighter start to the day.', songIds: ['flowers', 'perfect', 'heeriye', 'butta-bomma'] },
    { name: 'Late night drive', description: 'For the long way home.', songIds: ['blinding-lights', 'starboy', 'sahiba', 'finding-her'] },
    { name: 'Main character energy', description: 'Walk in like you own the scene.', songIds: ['tauba-tauba', 'levitating', 'arabic-kuthu', 'powerhouse'] },
    { name: 'Soft & slow', description: 'Take a breath and stay awhile.', songIds: ['someone-like-you', 'tum-hi-ho', 'apna-bana-le', 'sahiba'] },
    { name: 'Full volume', description: 'Turn it up. No skips.', songIds: ['believer', 'thunder', 'vaathi-coming', 'naatu-naatu'] },
    { name: 'Desi dance floor', description: 'Big beats, bigger hooks.', songIds: ['genda-phool', 'arabic-kuthu', 'aaj-ki-raat', 'lehanga'] },
    { name: 'Golden hour', description: 'Warm songs for warm light.', songIds: ['kesariya', 'heeriye', 'flowers', 'pasoori'] },
    { name: 'Focus flow', description: 'Easy listening while you work.', songIds: ['as-it-was', 'birds-of-a-feather', 'khayal', 'excuses'] },
    { name: 'Sing it out', description: 'You know every word.', songIds: ['shape-of-you', 'channa-mereya', 'counting-stars', 'cruel-summer'] },
    { name: 'Weekend plans', description: 'The weekend starts right here.', songIds: ['espresso', 'dynamite', 'levitating', 'jhoom-sharaabi'] }
];
