import gi; gi.require_version("Gtk","4.0"); gi.require_version("Adw","1"); from gi.repository import Gtk,Adw
def act(a):
    w=Gtk.ApplicationWindow(application=a,title="Yerli form",default_width=900,default_height=700); g=Gtk.Grid(row_spacing=8,column_spacing=12,margin_top=30,margin_start=30)
    for i,n in enumerate(["Ad","Soyad","Kent","Sokak","Kod","Not"]):
        l=Gtk.Label(label=n,xalign=0); e=Gtk.Entry(width_chars=30); l.set_mnemonic_widget(e); g.attach(l,0,i,1,1); g.attach(e,1,i,1,1)
    b=Gtk.Button(label="Gönder"); g.attach(b,1,6,1,1); w.set_child(g); w.present()
a=Adw.Application(); a.connect("activate",act); a.run([])
