from PIL import Image
im=Image.new('RGB',(1200,1350))
for i,f in enumerate(range(12,1080,24)):
 try:im.paste(Image.open(f'frames/{f:04}.jpg').resize((240,135)),(i%5*240,i//5*135))
 except:pass
im.save('sheet.jpg',quality=90)
