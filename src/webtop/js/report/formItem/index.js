/**
 * Created by benyue.liu on 2017/6/11.
 */
import CheckBoxFormControl from './CheckBoxFormControl';
import CheckBoxGroupFormControl from './CheckBoxGroupFormControl';
import CheckBoxTreeFormControl from './CheckBoxTreeFormControl';
import ColorFormControl from './ColorFormControl';
import DatePickerFormControl from './DatePickerFormControl';
import DimensionIdSelectFormControl from './DimensionIdSelectFormControl';
import FeaturesSettingFormControl from './FeaturesSettingFormControl';
import FontFamilySelectFormControl from './FontFamilySelectFormControl';
import FontSizeSelectFormControl from './FontSizeSelectFormControl';
import NumberFormControl from './NumberFormControl';
import PartIdSelectFormControl from './PartIdSelectFormControl';
import RadioButtonFormControl from './RadioButtonFormControl';
import RadioFormControl from './RadioFormControl';
import RegionIdSelectFormControl from './RegionIdSelectFormControl';
import RegionSelectControl from './RegionSelectControl';
import SelectFormControl from './SelectFormControl';
import SliderFormControl from './SliderFormControl';
import StatisticParamsSelectFormControl from './StatisticParamsSelectFormControl';
import TextboxFormControl from './TextboxFormControl';
import UpLoadFormControl from './UpLoadFormControl';

module.exports = {
    'checkbox': CheckBoxFormControl,
    'checkboxGroup': CheckBoxGroupFormControl,
    'color': ColorFormControl,
    'dateTime': DatePickerFormControl,
    'dimension': DimensionIdSelectFormControl,
    'fontFamilySelect': FontFamilySelectFormControl,
    'fontSizeSelect': FontSizeSelectFormControl,
    'image': UpLoadFormControl,
    'number': NumberFormControl,
    'part': PartIdSelectFormControl,
    'regionId': RegionIdSelectFormControl,
    'region': RegionSelectControl,
    'radio': RadioFormControl,
    'radioGroup': RadioButtonFormControl,
    'select': SelectFormControl,
    'settingFeatures': FeaturesSettingFormControl,
    'slider': SliderFormControl,
    'statisticParams': StatisticParamsSelectFormControl,
    'string': TextboxFormControl,
    'vCheckbox': CheckBoxTreeFormControl,
};

