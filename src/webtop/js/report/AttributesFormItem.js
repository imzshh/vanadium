/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CheckBoxFormControl from './formItem/CheckBoxFormControl';
import attributesItems from './formItem/index';
import SourceFieldNameFormControl from './formItem/SourceFieldNameFormControl';
import ValueSourceFormControl from './formItem/ValueSourceFormControl';
import TextboxFormControl from './formItem/TextboxFormControl';
import {Icon,Form} from 'antd';
const FormItem = Form.Item;

class AttributesFormItem extends Component {

    constructor(props){
        super(props);
        const {valueSource} = props.formItem || {};
        this.state = {
            isShowBindValueSourceBox: false,
            checkedValueSource: !valueSource || valueSource == 'specified' ? false : true
        };
    }

    render(){
        const {formItem,reportAttributes,pageAttributes,state,level,params,lang} = this.props;
        const {isShowBindValueSourceBox,checkedValueSource} = this.state;
        const {controlType,value,label,controlProps,sourceFieldName,valueSource,disableEditAttribute} = formItem || {};
        let ComponentItem = controlType && attributesItems[controlType];
        if(!ComponentItem){
            return null;
        }
        if(controlProps){
            controlProps.params = controlProps.params ? Object.assign({},controlProps.params,params) : params;
        }
        const valueSourceClassName = isShowBindValueSourceBox ? 'v-bind-form-item-layout' : 'v-hide-div';
        const valueSourceValue = !valueSource || valueSource == 'specified' ? '' : valueSource;
        const isShowIcon = !state || state == 'edit';
        return (
            <div>
                <ul className="v-form-item-layout">
                    <li>
                        <div className={isShowIcon ? "v-form-item-icon" : "v-hide-div"} onClick={this.handleTriggerBindingState.bind(this)}>
                            <Icon type="ellipsis" />
                        </div>
                    </li>
                    <li>
                        <div className="v-form-item-label">
                            {label}
                        </div>:
                    </li>
                    <li>
                        <ComponentItem value={value} {...controlProps} onChange={this.handleListenFormItemValueChange.bind(this)}/>
                    </li>
                </ul>
                <ul className={valueSourceClassName}>
                    <li>
                        <CheckBoxFormControl value={checkedValueSource} onChange={this.handleBindValueSourceChange.bind(this)}/> {lang.binding}
                    </li>
                    <li>
                        <ValueSourceFormControl value={valueSourceValue} disabled={!checkedValueSource} type={level}
                                                onChange={this.handleListenValueSourceValueChange.bind(this)}/>
                    </li>
                    <li>
                        {
                            valueSource == 'queryString' && state != 'view' ?
                                <TextboxFormControl value={sourceFieldName} disabled={!checkedValueSource} onChange={this.handleListenFieldNameChange.bind(this)}/> :
                                <SourceFieldNameFormControl value={sourceFieldName} reportAttributes={reportAttributes} pageAttributes={pageAttributes} valueType={controlType}
                                                            valueSource={valueSource} disabled={!checkedValueSource} onChange={this.handleListenSourceFieldNameChange.bind(this)}/>
                        }
                    </li>
                </ul>
                <div>
                    {
                        (level == 'report' || level == 'page') && (!state || state == 'edit') && !disableEditAttribute ?
                            <div>
                                <span className="v-report-delete-btn" onClick={() => this.handleEditFormItem(formItem)}><Icon type="edit" /></span>
                                <span className="v-report-delete-btn" onClick={() => this.handleDeleteFormItem(formItem)}><Icon type="close-circle-o" /></span>
                            </div> : ''
                    }
                </div>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {formItem,attributes,lang} = this.props;
        const {isShowBindValueSourceBox,checkedValueSource} = this.state;
        return nextProps.attributes != attributes || nextProps.formItem != formItem || nextProps.lang != lang ||
                nextState.isShowBindValueSourceBox != isShowBindValueSourceBox || nextState.checkedValueSource != checkedValueSource;
    }

    handleBindValueSourceChange(){
        const {checkedValueSource} = this.state;
        this.setState({
            checkedValueSource: !checkedValueSource
        });
    }

    handleTriggerBindingState(){
        const {isShowBindValueSourceBox} = this.state;
        this.setState({
            isShowBindValueSourceBox: !isShowBindValueSourceBox
        });
    }

    handleListenFormItemValueChange(value,width,height){
        const {onChange,formItem} = this.props;
        if(formItem){
            const item = Object.assign({},formItem,{value: value});
            onChange && onChange(item,width,height);
        }
    }

    handleListenValueSourceValueChange(valueSource){
        const {onChange,formItem} = this.props;
        if(formItem){
            const item = Object.assign({},formItem,{valueSource: valueSource,sourceFieldName: ""});
            onChange && onChange(item);
        }
    }

    handleListenSourceFieldNameChange(fieldName){
        const {onChange,formItem} = this.props;
        if(formItem){
            const item = Object.assign({},formItem,{sourceFieldName: fieldName});
            onChange && onChange(item);
        }
    }

    handleListenFieldNameChange(fieldName){
        const {onChange,formItem} = this.props;
        if(formItem){
            const item = Object.assign({},formItem,{sourceFieldName: fieldName});
            onChange && onChange(item);
        }
    }

    handleEditFormItem(){
        const {onEdit,formItem} = this.props;
        onEdit && onEdit(formItem);
    }

    handleDeleteFormItem(){
        const {onDelete,formItem} = this.props;
        onDelete && onDelete(formItem);
    }
}

export default reduxUtility.connectComponent({
    component: AttributesFormItem,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});