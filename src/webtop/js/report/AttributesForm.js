/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon,Modal,Button,Form} from 'antd';
const FormItem = Form.Item;
const confirm = Modal.confirm;

import AddFormItemModal from './AddFormItemModal';
import AttributesFormItem from './AttributesFormItem';
import GroupControl from './GroupControl';

class AttributesForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            formItemModalVisible: false,
            showSureButton: false,
            AddFormItemModal: Form.create()(AddFormItemModal),
            currentFormItem: null,
            currentFormItems: null,
        };
    }

    render(){
        const {lang,state,reportFormItems,pageFormItems,level,isGroup,dataSource,params} = this.props;
        const {formItemModalVisible,AddFormItemModal,currentFormItem,currentFormItems,showSureButton} = this.state;
        const addBtnLayout = {
            wrapperCol: {span: 22,offset: 1}
        };
        const itemGroupObj = {};
        let dataSourceValue = null,collectionSelectType = null;
        currentFormItems && Object.keys(currentFormItems).forEach((key,i) => {
            const formItem = currentFormItems[key];
            let {valueSource,name,value,controlProps} = formItem;
            let attributes = null;
            if(valueSource == 'reportAttribute'){
                attributes = reportFormItems;
            }else if(valueSource == 'pageAttribute'){
                attributes = pageFormItems;
            }
            let items = [],itemCroup = itemGroupObj['group_'+formItem.groupId];
            if(itemCroup){
                items = itemCroup.items;
            }
            if(name == 'DataSourceName' && dataSource){
                dataSource.forEach(dataSourceItem => {
                    if(dataSourceItem.name == value){
                        dataSourceValue = dataSourceItem.data;
                    }
                });
            }
            if(name == 'CollectionSelectType' && dataSourceValue){
                collectionSelectType = value;
            }
            if(name == 'FieldName' && dataSourceValue){
                const keys = this.getChildrenOfFieldName(dataSourceValue,collectionSelectType);
                if(keys.length){
                    const controlChildren = [];
                    keys.forEach(key => {
                        controlChildren.push({
                            name: key,
                            value: key
                        });
                    });
                    if(!controlProps){
                        controlProps = {};
                    }
                    formItem.controlProps = Object.assign({},controlProps,{children: controlChildren});
                }
            }
            if(!valueSource && formItem.groupId == null){
                return;
            }
            items.push(<AttributesFormItem key={i} formItem={formItem} attributes={attributes} formItems={currentFormItems}
                                           level={level} state={state} params={params}
                                           onEdit={this.handleEditFormItem.bind(this)}
                                           onDelete={this.handleDeleteFormItem.bind(this)}
                                           onChange={this.handleListenFormItemChange.bind(this)}/>);
            let {editableInViewMode} = formItem || {};
            if(state != 'view' || editableInViewMode){
                itemGroupObj['group_'+formItem.groupId] = {
                    name: formItem.groupName,
                    items: items
                };
            }
        });
        let groups = [];
        Object.keys(itemGroupObj).forEach((key,index) => {
            const {name,items} = itemGroupObj[key] || {};
            if(isGroup){
                groups.push(<GroupControl title={name} key={index}>{items}</GroupControl>)
            }else{
                groups = [].concat(groups,items);
            }
        });
        let formLayoutClassName = 'v-attributes-form-init';
        if(showSureButton){
            formLayoutClassName = '';
        }
        return (
            <div className={formLayoutClassName}>
                <div className="v-attribute-component-form-content">
                    <Form horizontal style={{marginTop: isGroup ? 0 : 8}}>
                        {groups}
                        {
                            (level == 'report' || level == 'page') && state != 'view' ?
                                <FormItem {...addBtnLayout}>
                                    <Button type="dashed"  className="v-report-form-button" onClick={this.handleOpenAddFormItemModal.bind(this)}>
                                        <Icon type="plus"/>
                                    </Button>
                                </FormItem> : ''
                        }
                        <AddFormItemModal visible={formItemModalVisible} level={level} formItems={currentFormItems} item={currentFormItem}
                                          reportAttributes={reportFormItems} pageAttributes={pageFormItems}
                                          onSure={this.handleSureAddFormItem.bind(this)}
                                          onCancel={this.handleCancelFormItemModal.bind(this)}/>
                    </Form>
                </div>
                <div className="v-attribute-component-btn">
                    <div className="v-toolbar">
                        <Button onClick={this.handleSureFormSetting.bind(this)}>{lang.ok}</Button>
                    </div>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formItems != this.props.formItems){
            this.setState({
                currentFormItems: nextProps.formItems
            });
        }
        if(nextProps.formState != this.props.formState){
            this.setState({
                showSureButton: false
            });
        }
    }

    getChildrenOfFieldName(data,collectionSelectType){
        const dataType = objectUtility.getDataType(data);
        let keys = [];
        switch (dataType){
            case 'array':
                let arrayItem = null;
                if(collectionSelectType == 'First'){
                    arrayItem = data[0];
                }else if(collectionSelectType == 'Last'){
                    arrayItem = data[data.length - 1];
                }else{

                }
                arrayItem && (keys = Object.keys(arrayItem));
                break;
            case 'object':
                keys = Object.keys(data);
                break;
        }
        return keys;
    }

    handleSureFormSetting(){
        this.setState({
            showSureButton: false
        },() => {
            const {onChange,level} = this.props;
            const {currentFormItems} = this.state;
            if(level == 'component'){
                const formItems = {};
                currentFormItems && Object.keys(currentFormItems).forEach(key => {
                    const {valueSource,sourceFieldName,value,name} = currentFormItems[key];
                    if(valueSource == "specified"){
                        formItems[key] = {valueSource,value,name}
                    }else{
                        formItems[key] = {valueSource,sourceFieldName,name}
                    }
                });
                onChange && onChange(formItems);
            }else{
                onChange && onChange(currentFormItems);
            }
        });
    }

    handleOpenAddFormItemModal(){
        this.setState({
            formItemModalVisible: true,
            AddFormItemModal: Form.create()(AddFormItemModal)
        });
    }

    handleSureAddFormItem(items){
        this.setState({
            formItemModalVisible: false,
            currentFormItem: null
        },() => {
            this.setState({
                showSureButton: true,
                currentFormItems: items
            });
        });
    }

    handleEditFormItem(formItem){
        this.setState({
            currentFormItem: formItem,
            showSureButton: true,
            AddFormItemModal: Form.create()(AddFormItemModal),
            formItemModalVisible: true
        });
    }

    handleDeleteFormItem(formItem){
        const {formItems,lang} = this.props;
        confirm({
            title: lang.sureDeleteFormItem(formItem.label),
            onOk: () => {
                const attributes = [];
                formItems && Object.keys(formItems).forEach(key => {
                    const item = formItems[key];
                    if(formItem.name != key){
                        attributes[key] = item;
                    }
                });
                this.setState({
                    showSureButton: true,
                    currentFormItems: attributes
                });
            },
            onCancel() {},
        });
    }

    handleCancelFormItemModal(){
        this.setState({
            formItemModalVisible: false,
            currentFormItem: null
        });
    }

    handleListenFormItemChange(item,width,heigth){
        const {currentFormItems} = this.state;
        const {name} = item || {};
        const newFormItems = Object.assign({},currentFormItems);
        newFormItems[name] = Object.assign({},item);
        this.setState({
            showSureButton: true,
            currentFormItems: newFormItems
        });
    }
}

AttributesForm = Form.create()(AttributesForm);

export default reduxUtility.connectComponent({
    component: AttributesForm,
    stateProps: [
        'lang'
    ],
    actionProps: []
});