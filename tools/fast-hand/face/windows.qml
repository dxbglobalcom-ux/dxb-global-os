// The two windows of the face: `front` has the keyboard (the box, the question), `aside` never has it (the sign, the closing line).
import QtQuick
import QtWebEngine

QtObject {
    component Pane: Window {
        id: pane
        property QtObject ear               // pane.Pane: `heard(message)`, `seen()`, `closed()`, `broke()`
        property string place
        property int pictures: 0            // so many more are to be on the screen before `ear.seen()` is called
        function run(script) { view.runJavaScript(script) }
        title: "dxb-fast-hand"
        color: "transparent"
        onClosing: (close) => { close.accepted = false; ear.closed() }
        Connections {
            target: pane
            enabled: pane.pictures > 0
            function onFrameSwapped() { if (--pane.pictures === 0) pane.ear.seen() }
        }
        WebEngineView {
            id: view
            anchors.fill: parent
            focus: true
            backgroundColor: "transparent"
            settings.focusOnNavigationEnabled: false
            onJavaScriptConsoleMessage: (level, message, line, source) => pane.ear.heard(message)
            onRenderProcessTerminated: pane.ear.broke()
            onContextMenuRequested: (request) => request.accepted = true
        }
        onEarChanged: view.url = Qt.resolvedUrl("face.html") + place
    }
    property Window front: Pane {
        objectName: "front"
        flags: Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint
    }
    property Window aside: Pane {
        objectName: "aside"
        place: "#aside"
        flags: Qt.FramelessWindowHint | Qt.X11BypassWindowManagerHint | Qt.WindowTransparentForInput | Qt.WindowDoesNotAcceptFocus
    }
}
