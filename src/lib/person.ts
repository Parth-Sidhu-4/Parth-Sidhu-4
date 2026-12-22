import site from './data/site.json';
import socials from './data/socials.json';
import history from './data/history.json';
import en from './locales/en.json';

export const person = {
  '@type': 'Person',
  '@id': site.home + '#parth-sidhu',
  name: site.name,
  url: site.home,
  image: new URL(en.photo.slice(1),site.home).href,
  sameAs: socials.filter(s => ['LinkedIn','GitHub'].includes(s.name)).map(s => s.url),
  ...(history.schools.includes('gsv') ? {
    affiliation: { '@type': 'CollegeOrUniversity', name: en.edu_gsv_institute, url: 'https://gsv.ac.in/' }
  } : {}),
  knowsAbout: ['Wireless communications','5G NR','Beamforming','Machine learning']
};
