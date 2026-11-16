using QRCoder;
using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class QrCodeService : IQrCodeService
{
    public string GeneratePatientQrCode(string registrationNumber, string fullName, string abhaAddress)
    {
        var payload = $"MEDICASE|MRN:{registrationNumber}|NAME:{fullName}|ABHA:{abhaAddress ?? "N/A"}|TIME:{DateTime.UtcNow:yyyyMMddHHmmss}";
        using var qrGenerator = new QRCodeGenerator();
        using var qrCodeData = qrGenerator.CreateQrCode(payload, QRCodeGenerator.ECCLevel.Q);
        using var pngQrCode = new PngByteQRCode(qrCodeData);
        var qrCodeBytes = pngQrCode.GetGraphic(20);
        return $"data:image/png;base64,{Convert.ToBase64String(qrCodeBytes)}";
    }
}
