const bibleBooks = {
  josue: { name: 'Josué', short: 'Js' },
  juizes: { name: 'Juízes', short: 'Jz' }
};

const steps = [
  ...joshuaSteps.map(step => ({ ...step, book: 'josue' })),
  ...judgesSteps.flatMap(chapter => {
    const overview = { ...chapter, book: 'juizes', zones: [] };
    const campaign = judgesCampaigns[chapter.ch];
    if (campaign) {
      overview.sequence = Object.entries(campaign).flatMap(([verse, places]) =>
        places.map(([name, id]) => ({verse, name, id}))
      );
      overview.places = [...new Set(overview.sequence.map(place => place.id).filter(Boolean))];
    }
    const verses = judgesVerses[chapter.ch].map((text, index) => {
      const vers = String(index + 1);
      const places = campaign?.[vers] || [];
      return {
        ...overview,
        vers,
        text,
        sequence: null,
        places: places.map(([, id]) => id).filter(Boolean)
      };
    });
    return [overview, ...verses];
  })
];

function passageReference(step) {
  return bibleBooks[step.book].name + ' ' + step.ch + ':' + step.vers;
}
