// hand picked movies for each mood on the film reel.
// the ids are imdb ids, so clicking one loads its details from the same api as a search.
// to change a pick, swap the id, title and year here. nothing else needs to change.
const PICKS = {
	laugh: [
		{ id: 'tt0829482', title: 'Superbad', year: '2007' },
		{ id: 'tt0080339', title: 'Airplane!', year: '1980' },
		{ id: 'tt2278388', title: 'The Grand Budapest Hotel', year: '2014' }
	],
	scream: [
		{ id: 'tt5052448', title: 'Get Out', year: '2017' },
		{ id: 'tt0084787', title: 'The Thing', year: '1982' },
		{ id: 'tt0078748', title: 'Alien', year: '1979' }
	],
	think: [
		{ id: 'tt1375666', title: 'Inception', year: '2010' },
		{ id: 'tt2543164', title: 'Arrival', year: '2016' },
		{ id: 'tt0133093', title: 'The Matrix', year: '1999' }
	],
	escape: [
		{ id: 'tt0245429', title: 'Spirited Away', year: '2001' },
		{ id: 'tt1392190', title: 'Mad Max: Fury Road', year: '2015' },
		{ id: 'tt0816692', title: 'Interstellar', year: '2014' }
	],
	cry: [
		{ id: 'tt1049413', title: 'Up', year: '2009' },
		{ id: 'tt2380307', title: 'Coco', year: '2017' },
		{ id: 'tt0119217', title: 'Good Will Hunting', year: '1997' }
	]
};
