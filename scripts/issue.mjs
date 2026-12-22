import sharp from 'sharp';
await sharp('static/images/cover.webp').extract({left:645,top:54,width:805,height:573})
  .resize(700).webp({quality:76,effort:5}).toFile('static/images/issue.webp');
