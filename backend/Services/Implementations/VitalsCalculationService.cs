using MediCase.Web.Services.Interfaces;

namespace MediCase.Web.Services.Implementations;

public class VitalsCalculationService : IVitalsCalculationService
{
    public (decimal Bmi, string Category, string ColorClass) CalculateBmi(decimal heightCm, decimal weightKg)
    {
        if (heightCm <= 0 || weightKg <= 0)
            return (0, "Invalid Input", "secondary");

        decimal heightM = heightCm / 100m;
        decimal bmi = Math.Round(weightKg / (heightM * heightM), 1);

        string category;
        string colorClass;

        if (bmi < 18.5m)
        {
            category = "Underweight";
            colorClass = "warning";
        }
        else if (bmi < 25.0m)
        {
            category = "Normal (Healthy Weight)";
            colorClass = "success";
        }
        else if (bmi < 30.0m)
        {
            category = "Overweight";
            colorClass = "warning";
        }
        else if (bmi < 35.0m)
        {
            category = "Obese Class I";
            colorClass = "danger";
        }
        else if (bmi < 40.0m)
        {
            category = "Obese Class II (Severe)";
            colorClass = "danger";
        }
        else
        {
            category = "Obese Class III (Morbid)";
            colorClass = "danger";
        }

        return (bmi, category, colorClass);
    }
}
