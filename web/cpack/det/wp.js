/* DET luyện tập – "Write About the Photo" (tự soạn): mô tả bức ảnh. { id, lv: 1..5, alt: mô tả cảnh bằng tiếng Anh, kw: [[từ đồng nghĩa…], …] (mỗi nhóm = 1 chi tiết nên nhắc), img?: đường dẫn ảnh CC0/Muse }.
 * Chưa có ảnh (img trống) → màn hình mô tả cảnh bằng chữ; danh sách ảnh Muse cần làm: docs/specs/det-practice.md §Ảnh cần Muse. */
(function (g) {
  g.DET_WP = [
    { id: 'wp1', lv: 1, alt: 'A girl is reading a book on a bench in a park.', kw: [['girl', 'woman', 'child'], ['book'], ['bench', 'sit', 'sitting'], ['park', 'garden', 'trees']] },
    { id: 'wp2', lv: 1, alt: 'A man is cooking in a kitchen and smiling.', kw: [['man', 'person'], ['cook', 'cooking', 'kitchen'], ['smile', 'smiling', 'happy']] },
    { id: 'wp3', lv: 2, alt: 'Two children are building a sandcastle on the beach near the sea.', kw: [['children', 'kids', 'boys', 'girls'], ['sandcastle', 'sand', 'building'], ['beach'], ['sea', 'water', 'waves']] },
    { id: 'wp4', lv: 2, alt: 'A busy street market with fruit and vegetables and many customers.', kw: [['market', 'stalls', 'street'], ['fruit', 'vegetables'], ['customers', 'people', 'buying'], ['busy', 'crowded']] },
    { id: 'wp5', lv: 3, alt: 'A cyclist is riding along a river at sunrise while the city appears in the distance.', kw: [['cyclist', 'bike', 'cycling', 'riding'], ['river', 'water'], ['sunrise', 'morning', 'sun'], ['city', 'buildings', 'distance']] },
    { id: 'wp6', lv: 3, alt: 'A teacher is pointing at a whiteboard while students take notes in a classroom.', kw: [['teacher'], ['whiteboard', 'board'], ['students', 'pupils'], ['notes', 'writing', 'classroom']] },
    { id: 'wp7', lv: 4, alt: 'A group of volunteers are planting young trees on a hillside after heavy rain.', kw: [['volunteers', 'group', 'people'], ['planting', 'trees'], ['hillside', 'hill', 'slope'], ['rain', 'wet', 'muddy']] },
    { id: 'wp8', lv: 5, alt: 'An elderly craftsman is carefully repairing a wooden clock in a cluttered workshop lit by a single lamp.', kw: [['craftsman', 'man', 'elderly', 'old'], ['repairing', 'fixing', 'clock'], ['workshop', 'cluttered', 'tools'], ['lamp', 'light', 'lit']] },
  ];
})(typeof self !== 'undefined' ? self : this);
