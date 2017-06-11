/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import attributesItems from './formItem/index';
import SourceFieldNameFormControl from './formItem/SourceFieldNameFormControl';
import ValueSourceFormControl from './formItem/ValueSourceFormControl';
import TextboxFormControl from './formItem/TextboxFormControl';
import {Icon} from 'antd';

class AttributesFormItem extends Component {

    render(){
        const {formItem,attributes,state,level} = this.props;
        const {controlType,value,label,controlProps,sourceFieldName,valueSource} = formItem || {};
        let ComponentItem = controlType && attributesItems[controlType];
        if(!ComponentItem){
            return null;
        }
        return (
            <div>
                <div>
                    <Icon type="ellipsis" /> {label} <span><ComponentItem value={value} {...controlProps} onChange={this.handleListenFormItemValueChange.bind(this)}/></span>
                </div>
                <div>
                    <ValueSourceFormControl value={valueSource} type={level} onChange={this.handleListenValueSourceValueChange.bind(this)}/>
                    {
                        valueSource == 'queryString' && state != 'view' ?
                            <TextboxFormControl value={sourceFieldName} onChange={this.handleListenFieldNameChange.bind(this)}/> :
                            <SourceFieldNameFormControl value={sourceFieldName} attributes={attributes} onChange={this.handleListenSourceFieldNameChange.bind(this)}/>
                    }
                </div>
                <div>
                    {
                        (level == 'report' || level == 'page') && (!state || state != 'edit') ?
                            <div>
                                <span className="v-report-delete-btn" onClick={() => this.handleEditFormItem(formItem)}><Icon type="edit" /></span>
                                <span className="v-report-delete-btn" onClick={() => this.handleDeleteFormItem(formItem)}><Icon type="close-circle-o" /></span>
                            </div> : ''
                    }
                </div>
            </div>
        )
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