import Cocoa
import UniformTypeIdentifiers
import WebKit

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var service: Process?
    var retries = 0
    let root = URL(string:"http://127.0.0.1:8765/")!
    func applicationDidFinishLaunching(_ note: Notification) {
        let menu = NSMenu()
        let entry = NSMenuItem()
        menu.addItem(entry)
        let app = NSMenu()
        app.addItem(withTitle:"Quit SAMROS",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        entry.submenu = app
        let edit = NSMenuItem(title:"Edit", action:nil,keyEquivalent:"")
        menu.addItem(edit)
        let commands = NSMenu(title:"Edit")
        for (title,action,key) in [("Copy","copy:","c"),("Paste","paste:","v"),("Cut","cut:","x"),("Select All","selectAll:","a"),("Undo","undo:","z")] {
            commands.addItem(withTitle:title,action:Selector(action),keyEquivalent:key)
        }
        edit.submenu=commands
        NSApp.mainMenu=menu
        window=NSWindow(contentRect:NSRect(x:0,y:0,width:1260,height:820),styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
        window.isReleasedWhenClosed=false; window.minSize=NSSize(width:760,height:540)
        window.title="SAMROS  •  Creative workspace"
        window.center()
        web=WKWebView()
        web.navigationDelegate=self
        web.uiDelegate=self
        window.contentView=web
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        web.loadHTMLString("<body style='font:22px system-ui;padding:10%;background:#eef3ef'>Opening Sam’s workspace…</body>",baseURL:nil)
        start()
    }
    func start() {
        guard let dir=Bundle.main.resourceURL?.appendingPathComponent("app") else{return}
        let task=Process()
        task.currentDirectoryURL=dir
        task.executableURL=URL(fileURLWithPath:"/usr/bin/env")
        task.arguments=["python3","-B","serve.py"]
        var env=ProcessInfo.processInfo.environment
        env["PATH"]="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
        task.environment=env
        try? task.run()
        service=task
        check()
    }
    func check(){
        URLSession.shared.dataTask(with:root.appendingPathComponent("desktop.html")) { data, response, err in
            DispatchQueue.main.async{
                if let body=data, String(data:body,encoding:.utf8)?.contains("SAMROS Studio") == true {
                    self.web.load(URLRequest(url:self.root.appendingPathComponent("desktop.html")))
                } else if self.retries<35 {
                    self.retries+=1
                    DispatchQueue.main.asyncAfter(deadline:.now()+0.4){self.check()}
                } else {
                    self.web.loadHTMLString("Install Python 3.10+ and free port 8765, then reopen SAMROS.",baseURL:nil)
                }
            }
        }.resume()
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        if let u=action.request.url, u.scheme=="samros-import" {
            decisionHandler(.cancel)
            guard action.navigationType == .linkActivated, action.sourceFrame.isMainFrame,
                webView.url?.host=="127.0.0.1",webView.url?.path=="/desktop.html",
                let kind=u.host, ["google","instagram"].contains(kind) else { return }
            let panel=NSOpenPanel()
            panel.title="Import "+kind.capitalized+" OAuth client"
            panel.message="Choose the application JSON from your provider. The configuration stays on this Mac."
            panel.canChooseDirectories=false
            panel.allowsMultipleSelection=false
            panel.allowedContentTypes=[.json]
            panel.begin { response in
                guard response == .OK, let src=panel.url else {return}
                do {
                    let data=try Data(contentsOf:src)
                    let json=try JSONSerialization.jsonObject(with:data) as? [String:Any]
                    let cfg=kind=="google" ? json?["installed"] as? [String:Any] : json
                    let fields=kind=="google" ? ["client_id","client_secret","auth_uri","token_uri"] : ["id","secret","redirect","version"]
                    guard fields.allSatisfy({!(cfg?[$0] as? String ?? "").isEmpty}) else {throw CocoaError(.fileReadCorruptFile)}
                    if kind=="google" {
                        guard let token=cfg?["token_uri"] as? String,token=="https://oauth2.googleapis.com/token",
                              let auth=cfg?["auth_uri"] as? String,auth.hasPrefix("https://accounts.google.com/") else {throw CocoaError(.fileReadCorruptFile)}
                    } else if !(cfg?["redirect"] as? String ?? "").hasPrefix("https://"){throw CocoaError(.fileReadCorruptFile)}
                    let dest=FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".samros/"+kind+"-client.json")
                    try data.write(to:dest,options:.withoutOverwriting)
                    try FileManager.default.setAttributes([.posixPermissions:0o600],ofItemAtPath:dest.path)
                    webView.evaluateJavaScript("close();draw().then(()=>show('Client saved on this Mac. Select the account to sign in.'))")
                } catch {
                    let alert=NSAlert()
                    alert.messageText="Could not import this client"
                    alert.informativeText="Check the provider, application type and JSON fields. Existing configurations are preserved."
                    alert.runModal()
                }
            }
            return
        }
        if let u=action.request.url, u.scheme=="https" {
            if action.navigationType == .linkActivated {NSWorkspace.shared.open(u)}
            decisionHandler(.cancel)
        } else if let u=action.request.url,u.scheme=="about" || (u.host=="127.0.0.1" && u.port==8765) {decisionHandler(.allow)}
        else {decisionHandler(.cancel)}
    }
    func webView(_ webView:WKWebView,runJavaScriptConfirmPanelWithMessage message:String,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping(Bool)->Void){
        let alert=NSAlert()
        alert.messageText=message
        alert.addButton(withTitle:"Continue")
        alert.addButton(withTitle:"Cancel")
        completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{false}
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool{window.makeKeyAndOrderFront(nil);return true}
    func applicationWillTerminate(_ note:Notification){if let p=service,p.isRunning{p.terminate()}}
}
let app=NSApplication.shared
let delegate=App()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
