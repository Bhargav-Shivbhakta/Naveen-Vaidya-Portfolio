export function sample() {
  const ph = (n) => ({ src: 'images/' + n, alt: 'Sample photo', focus: '50% 50%' });
  return [
    { id: 'blk-t1', type: 'text', heading: 'Sample text block', paragraphs: ['First paragraph of sample text for the test.', 'Second paragraph.'] },
    { id: 'blk-t2', type: 'photoText', heading: 'Photo and text', text: 'Words beside a photo.', photo: ph('dimolab-group.jpg'), side: 'right', button: { label: 'Visit the lab', href: 'dimolab/index.html' } },
    { id: 'blk-t3', type: 'cards', heading: 'Cards', lead: 'A short lead.', cards: [{ title: 'One', text: 'Card one', link: { label: 'More', href: 'about.html' } }, { title: 'Two', text: 'Card two', link: { label: '', href: '' } }] },
    { id: 'blk-t4', type: 'list', heading: 'List', lead: '', rows: [{ title: 'Row one', detail: 'Detail', year: '2024', href: '' }, { title: 'Row two', detail: '', year: '', href: 'https://example.org' }] },
    { id: 'blk-t5', type: 'numbers', heading: 'Numbers', figures: [{ value: '12', label: 'things' }, { value: '3', label: 'more' }] },
    { id: 'blk-t6', type: 'quote', quote: 'A sample quote for the test.', who: 'Someone', role: 'Role' },
    { id: 'blk-t7', type: 'gallery', heading: 'Gallery', photos: [{ ...ph('dimolab-lab-meeting.jpg'), caption: 'Caption one' }, { ...ph('talk-pokhara.jpg'), caption: '' }] },
    { id: 'blk-t8', type: 'buttons', heading: 'Buttons', text: 'Go somewhere.', buttons: [{ label: 'Contact', href: 'contact.html' }, { label: 'News', href: 'news.html' }] },
    { id: 'blk-t9', type: 'panel', heading: 'Highlight panel', text: 'Call to act.', buttons: [{ label: 'Join', href: 'dimolab/join.html' }] },
    { id: 'blk-ta', type: 'text', heading: '', paragraphs: [''] },
  ];
}
