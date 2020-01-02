export function shouldCountForQualityStatisticForSMPV(dimension)
{
    var dimensionCode = dimension.code;
    if (dimensionCode[0] == "F")
    {
        // 功能尺寸
        return true;
    }

    var dimensionCategory = dimension.category;
    if (dimensionCode.length < 6)
    {
        return false;
    }
    var dimensionType = dimensionCode[5];

    // 对旧版测点名的兼容性处理。旧版测点命名如：RT1001A
    if (dimensionType >= '0' && dimensionType <= '9')
    {
        dimensionType = dimensionCode[6];
    }

    if (dimensionType == 'A' || dimensionType == 'E')
    {
        if (dimensionCategory == "T" || dimensionCategory == "ND")
        {
            return true;
        }
        else
        {
            return false;
        }
    }

    if (dimensionType == 'B' ||
        dimensionType == 'H' ||
        dimensionType == 'N' ||
        dimensionType == 'S' ||
        dimensionType == 'T' ||
        dimensionType == 'P')
    {
        if (dimensionCategory == "X" ||
            dimensionCategory == "Y" ||
            dimensionCategory == "Z")
        {
            return true;
        }
        else
        {
            return false;
        }
    }
    return false;
}