using MediCase.Web.Services.Implementations;
using Xunit;

namespace MediCase.Tests;

public class EmergencyDetectionTests
{
    private readonly EmergencyDetectionService _service = new();

    [Fact]
    public void EvaluateSymptoms_ShouldDetectChestPainEmergency()
    {
        var result = _service.EvaluateSymptoms(
            chiefComplaint: "Severe crushing chest pain radiating to left shoulder",
            hpi: "Started 1 hour ago with profuse sweating",
            ros: null,
            systolicBp: 140,
            spo2: 98
        );

        Assert.True(result.IsEmergency);
        Assert.NotNull(result.TriggerSymptom);
        Assert.Contains("crushing chest", result.TriggerSymptom.ToLowerInvariant());
    }

    [Fact]
    public void EvaluateSymptoms_ShouldDetectHypoxemiaEmergency()
    {
        var result = _service.EvaluateSymptoms(
            chiefComplaint: "Fever and mild cough",
            hpi: "Since yesterday",
            ros: null,
            systolicBp: 120,
            spo2: 84 // Dangerously low SpO2 (<90%)
        );

        Assert.True(result.IsEmergency);
        Assert.Contains("Hypoxemia", result.TriggerSymptom);
    }

    [Fact]
    public void EvaluateSymptoms_ShouldNotTriggerOnRoutineSymptoms()
    {
        var result = _service.EvaluateSymptoms(
            chiefComplaint: "Knee joint stiffness and mild lower back pain",
            hpi: "Chronic for 6 months",
            ros: "Normal appetite, mild acidity",
            systolicBp: 124,
            spo2: 99
        );

        Assert.False(result.IsEmergency);
        Assert.Null(result.TriggerSymptom);
    }
}
