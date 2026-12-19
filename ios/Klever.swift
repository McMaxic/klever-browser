import SwiftUI
import WebKit

@main
struct KleverApp: App {
    var body: some Scene {
        WindowGroup { Browser().preferredColorScheme(.dark) }
    }
}

@MainActor
final class Tabs: NSObject, ObservableObject, WKNavigationDelegate, WKUIDelegate {
    @Published var pages = [WKWebView]()
    @Published var selection = 0
    @Published var address = ""
    @Published var marks = UserDefaults.standard.stringArray(forKey: "marks") ?? []
    @Published var history = UserDefaults.standard.stringArray(forKey: "history") ?? []
    var page: WKWebView { pages[selection] }
    override init() {
        super.init()
        add()
    }
    func select(_ index: Int) {
        selection = index
        address = page.url?.absoluteString ?? ""
    }
    func add() {
        let v = WKWebView()
        v.navigationDelegate = self
        v.uiDelegate = self
        v.allowsBackForwardNavigationGestures = true
        pages.append(v)
        select(pages.count - 1)
    }
    func close() {
        page.stopLoading()
        pages.remove(at: selection)
        if pages.isEmpty { add() } else { select(min(selection, pages.count - 1)) }
    }
    func go(_ input: String) {
        var value = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty else { return }
        if !value.contains("://") {
            if value.contains(".") && !value.contains(" ") {
                value = "https://" + value
            } else {
                var query = URLComponents(string: "https://duckduckgo.com/")!
                query.queryItems = [URLQueryItem(name: "q", value: value)]
                value = query.string ?? ""
            }
        }
        guard let url = URL(string: value), url.scheme == "https", url.host != nil else {
            address = page.url?.absoluteString ?? ""
            return
        }
        page.load(URLRequest(url: url))
        address = value
        objectWillChange.send()
    }
    func bookmark() {
        guard let link = page.url?.absoluteString else { return }
        marks.removeAll { $0 == link }
        marks.insert(link, at: 0)
        UserDefaults.standard.set(marks, forKey: "marks")
    }
    func webView(_ view: WKWebView, didCommit navigation: WKNavigation!) {
        if view === page { address = view.url?.absoluteString ?? "" }
    }
    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        guard let link = view.url?.absoluteString else { return }
        history.removeAll { $0 == link }
        history.insert(link, at: 0)
        history = Array(history.prefix(300))
        UserDefaults.standard.set(history, forKey: "history")
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.targetFrame == nil, let url = navigationAction.request.url, url.scheme == "https" {
            add()
            go(url.absoluteString)
        }
        return nil
    }
}

struct WebPage: UIViewRepresentable {
    let view: WKWebView
    func makeUIView(context: Context) -> WKWebView { view }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

struct Browser: View {
    @StateObject private var tabs = Tabs()
    @AppStorage("gx") private var gx = false
    @State private var section = ""
    @FocusState private var editing: Bool
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                TextField("Поиск или HTTPS-адрес", text: $tabs.address)
                    .focused($editing).keyboardType(.webSearch).textInputAutocapitalization(.never)
                    .autocorrectionDisabled().submitLabel(.go)
                    .onSubmit { tabs.go(tabs.address) }
                    .padding(11).background(.white.opacity(0.09), in: Capsule())
                Button("GX") { withAnimation(.easeInOut(duration: 0.22)) { gx.toggle() } }
                Menu {
                    Button("Добавить закладку") { tabs.bookmark() }
                    Button("Закладки") { section = "Закладки" }
                    Button("История") { section = "История" }
                    Button("Закрыть вкладку") { tabs.close() }
                } label: { Image(systemName: "ellipsis.circle").padding(8) }
            }.padding(9)
            ZStack {
                WebPage(view: tabs.page).id(ObjectIdentifier(tabs.page))
                if tabs.page.url == nil && !tabs.page.isLoading {
                    LinearGradient(colors: [.black, gx ? .pink.opacity(0.4) : .indigo.opacity(0.6)], startPoint: .top, endPoint: .bottom)
                    Button { editing = true } label: {
                        VStack(spacing: 18) {
                            Image(systemName: "suit.club.fill").font(.system(size: 60))
                            Text("Клевер").font(.largeTitle.bold()).foregroundStyle(.white)
                            Label("Начать поиск", systemImage: "magnifyingglass")
                        }
                    }
                }
            }.frame(maxWidth: .infinity, maxHeight: .infinity)
            HStack {
                Button { tabs.page.goBack() } label: { Image(systemName: "chevron.left") }
                Spacer()
                Button { tabs.page.goForward() } label: { Image(systemName: "chevron.right") }
                Spacer()
                Button { tabs.page.reload() } label: { Image(systemName: "arrow.clockwise") }
                Spacer()
                Button { tabs.add(); editing = true } label: { Image(systemName: "plus") }
                Spacer()
                Button(String(tabs.pages.count)) { section = "Вкладки" }.buttonStyle(.bordered)
            }.font(.title3).padding(.horizontal, 22).frame(height: 54)
        }
        .background(gx ? Color(red: 0.12, green: 0.04, blue: 0.09) : Color(white: 0.13))
        .tint(gx ? .pink : .mint)
        .sheet(isPresented: Binding(get: { !section.isEmpty }, set: { if !$0 { section = "" } })) {
            NavigationStack {
                List {
                    if section == "Вкладки" {
                        ForEach(tabs.pages.indices, id: \.self) { i in
                            Button(tabs.pages[i].title ?? "Новая вкладка") { tabs.select(i); section = "" }
                        }
                    } else {
                        ForEach(section == "Закладки" ? tabs.marks : tabs.history, id: \.self) { item in
                            Button(item) { tabs.go(item); section = "" }
                        }
                    }
                }.navigationTitle(section)
            }
        }
    }
}
