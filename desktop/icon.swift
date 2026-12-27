import AppKit
let rect=NSRect(x:0,y:0,width:1024,height:1024)
let image=NSImage(size:rect.size)
image.lockFocus()
let bg=NSBezierPath(roundedRect:NSInsetRect(rect,64,64),xRadius:200,yRadius:200)
NSGradient(starting:NSColor(red:0.28,green:0.19,blue:0.63,alpha:1),ending:NSColor(red:0.06,green:0.04,blue:0.17,alpha:1))!.draw(in:bg,angle:-50)
let symbol=NSImage(contentsOfFile:CommandLine.arguments[2])!
symbol.draw(in:NSRect(x:208,y:297,width:608,height:430))
image.unlockFocus()
let bitmap=NSBitmapImageRep(data:image.tiffRepresentation!)!
try! bitmap.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[1]))
