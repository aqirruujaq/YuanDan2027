// 能通过够dotnet watch --project YuanDan2027.Avalonia.Preview实时更新Sandbox中的视图，不用刷新界面
// 若要测试自行创建class SandboxControl : UserControl

using Avalonia;
using Avalonia.Controls;
using Avalonia.Threading;
using Avalonia.Themes.Fluent;
using System.Reflection.Metadata;
using System.Reflection;

[assembly: MetadataUpdateHandler(typeof(HotReloadHandler))]

AppBuilder.Configure<Application>()
    .UsePlatformDetect().Start((app, _) =>
    {
        app.Styles.Add(new FluentTheme());
        var window = new Window
        {
            Title = "Preview",
            Width = 960,
            Height = 540,
            Content = CreateView()
        };

        HotReloadHandler.Updated += (_, _) =>
        {
            Dispatcher.UIThread.Post(() => window.Content = CreateView());
        };

        window.Show();
        app.Run(window);
    }, []);

static Control CreateView()
{
    var sandboxType = 
        Assembly.GetExecutingAssembly()
            .GetTypes()
            .FirstOrDefault(t => t.Name == "SandboxControl" && typeof(Control).IsAssignableFrom(t));
    if (sandboxType != null && Activator.CreateInstance(sandboxType) is Control sandbox)
    {
        return sandbox;
    }
    return new TextBlock
    {
        Text = "没有发现SandboxControl"
    };
}

static class HotReloadHandler
{
    public static event EventHandler? Updated;

    public static void ClearCache(Type[]? _) { }

    public static void UpdateApplication(Type[]? _)
    {
        Updated?.Invoke(null, EventArgs.Empty);
    }
}
