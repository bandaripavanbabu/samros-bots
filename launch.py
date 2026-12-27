"""Start the local workspace with a browser window after installing prerequisites."""
import threading
import webbrowser
import serve

if __name__ == '__main__':
    threading.Timer(1.5,webbrowser.open,args=('http://'+serve.HOST+'/desktop.html',)).start()
    serve.main()
