import AppKit
let rect=NSRect(x:0,y:0,width:1024,height:1024)
let image=NSImage(size:rect.size)
image.lockFocus()
let bg=NSBezierPath(roundedRect:NSInsetRect(rect,64,64),xRadius:200,yRadius:200)
NSGradient(starting:NSColor(red:0.06,green:0.34,blue:0.23,alpha:1),ending:NSColor(red:0.01,green:0.09,blue:0.07,alpha:1))!.draw(in:bg,angle:-50)
let orb=NSBezierPath(ovalIn:NSInsetRect(rect,201,201))
NSGradient(starting:NSColor(red:0.73,green:1,blue:0.86,alpha:1),ending:NSColor(red:0.12,green:0.72,blue:0.49,alpha:1))!.draw(in:orb,angle:-68)
NSColor(red:0.03,green:0.15,blue:0.12,alpha:1).setFill()
for x in [375,565] {NSBezierPath(ovalIn:NSRect(x:x,y:488,width:84,height:147)).fill()}
NSColor.white.setFill()
for x in [388,578] {NSBezierPath(ovalIn:NSRect(x:x,y:578,width:29,height:32)).fill()}
let ring=NSBezierPath()
ring.move(to:NSPoint(x:155,y:481))
ring.curve(to:NSPoint(x:869,y:481),controlPoint1:NSPoint(x:150,y:350),controlPoint2:NSPoint(x:874,y:350))
ring.lineWidth=12
NSColor.white.setStroke()
ring.stroke()
NSColor.systemOrange.setFill()
NSBezierPath(ovalIn:NSRect(x:470,y:340,width:84,height:84)).fill()
image.unlockFocus()
let bitmap=NSBitmapImageRep(data:image.tiffRepresentation!)!
try! bitmap.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[1]))
