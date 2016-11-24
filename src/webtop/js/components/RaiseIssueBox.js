/**
 * Created by benyue.liu on 2016/10/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import {Card,Tree,Modal,Steps,DatePicker,Menu,Input,Button,Form,Select,Table,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;
const confirm = Modal.confirm;

import IssueDescriptionBox from './IssueDescriptionBox';
import SelectPartsTableModal from '../components/SelectPartsTableModal';
import SelectPointsForm from '../components/SelectPointsForm';
import moment from 'moment';

class PoseProblemBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            shopId: undefined,
            parts: [],
            issueType: [],
            dimensions: [],
            issueDescription: {},
            occurrenceTime: null,
            vehicleModel: null,
            distributePersonId: undefined,
            selectPartModalVisible: false,
            selectDimensionModalVisible: false,
            partId: '',
        };
    }

    render(){
        const {lang,style,issueTypesOrReasons,isEdit,users} = this.props;
        const {parts,shopId,dimensions,partId,issueType,distributePersonId,selectPartModalVisible,selectDimensionModalVisible,
                vehicleModel,issueDescription,occurrenceTime} = this.state;
        const {shopList,partList} = this.getShopsOrPartsList();
        let issueTypes = [];
        if(issueTypesOrReasons && issueTypesOrReasons.length){
            issueTypesOrReasons.forEach(item => {
                if(item.code == 'issueTypes'){
                    issueTypes = item.items;
                }
            });
        }
        const loopSelect = (data,getType) => {
            const optionHtml = [];
            if(!data){
                return optionHtml;
            }
            data.forEach(item => {
                let value = item.id + '';
                if(getType == 'id'){
                    value = item.id + '';
                }else if(getType == 'name'){
                    value = item.name;
                }
                optionHtml.push(<Option key={item.id} value={value}>{item.name}</Option>);
            });
            return optionHtml;
        };
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 21}
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 21,offset: 3}
        };
        const tableStyle = {
            maxHeight: 200
        };
        const spanStyle = {
            color: '#2db7f5',
            cursor: 'pointer'
        };
        const dimensionColumns = [{
            title: lang.monitoring,
            dataIndex: 'name',
            width: '90%'
        }];
        const partColumns = [{
            title: lang.part,
            dataIndex: 'name',
            width: '90%'
        }];
        if(isEdit){
            dimensionColumns.push({
                render: (item,data,index) => <span style={spanStyle} onClick={this.handleDeleteDimensionClick.bind(this,data)}>{lang.delete}</span>
            });
            partColumns.push({
                render: (item,data,index) => <span style={spanStyle} onClick={this.handleDeletePartClick.bind(this,data)}>{lang.delete}</span>
            });
        }
        const partDataSource = [];
        let partIds = [];
        if(partList){
            partList.forEach(part => {
                if(parts && parts.length){
                    partIds = [];
                    parts.forEach(item => {
                        partIds.push(item.id);
                        if(item.id == part.id){
                            partDataSource.push(part);
                        }
                    });
                }
            });
        }
        const distributePersons = [];
        let dimensionDataSource = [],distributePersonName = '',shopName = '';
        if(dimensions && dimensions.length){
            dimensions.forEach(item => {
                dimensionDataSource.push({key:item.id,name:item.name});
            });
        }
        if(users && users.count()){
            users.map(user => {
                if(!isEdit && distributePersonId == user.get('id')){
                    distributePersonName =  user.get('account');
                }
                const item = {
                    id: user.get('id'),
                    name: user.get('account')
                };
                distributePersons.push(item);
            });
        }
        if(!isEdit && shopList && shopList.length){
            shopList.forEach(shopItem => {
                if(shopId == shopItem.id){
                    shopName = shopItem.name;
                }
            });
        }
        let partTableParams = {
            columns: partColumns,
            dataSource: []
        };
        if(partDataSource && partDataSource.length){
            const partScrollHeight = 35*partDataSource.length > tableStyle.maxHeight ? tableStyle.maxHeight : 35*partDataSource.length;
            partTableParams = {
                columns: partColumns,
                dataSource: partDataSource,
                scroll: {y: partScrollHeight},
                bodyStyle: tableStyle
            };
        }
        let dimensionTableParams = {
            columns: dimensionColumns,
            dataSource: []
        };
        if(dimensionDataSource && dimensionDataSource.length){
            const dimensionScrollHeight = 35*dimensionDataSource.length > tableStyle.maxHeight ? tableStyle.maxHeight : 35*dimensionDataSource.length;
            dimensionTableParams = {
                columns: dimensionColumns,
                dataSource: dimensionDataSource,
                scroll: {y:dimensionScrollHeight},
                bodyStyle: tableStyle
            };
        }
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.occurrenceTime} required>
                        {
                            isEdit ?
                                <DatePicker showTime value={occurrenceTime ? moment(occurrenceTime,"YYYY-MM-DD HH:mm:ss") : null} format='YYYY-MM-DD HH:mm:ss'
                                            onChange={this.handleSetOccurrenceTimeChange.bind(this)}/>
                                : <div>{occurrenceTime}</div>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.shop}>
                        {
                            isEdit ?
                                <Select placeholder={lang.pleaseSelectShop} value={shopId ? shopId + '' : shopId} onChange={this.handleSelectShopsChange.bind(this)}>
                                    {loopSelect(shopList,'id')}
                                </Select> : <div>{shopName}</div>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.vehicleModel} required>
                        {
                            isEdit ?
                                <Input value={vehicleModel} placeholder={lang.vehicleModel} onChange={this.handleSetVehicleModelChange.bind(this)}/>
                                : <div>{vehicleModel}</div>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.part}>
                        {
                            parts && parts.length ?
                                <div className="v-process-table-td">
                                    <Table {...partTableParams} pagination={false} size="middle"
                                            onRowClick={this.handleSelectPartsTableRow.bind(this)} rowClassName={this.settingRowStyle.bind(this)}/>
                                </div> : ''
                        }
                        {
                            isEdit ?
                                <div>
                                    <Button onClick={this.handleShowSelectPartsModal.bind(this)} style={{fontSize: 12}}><Icon type="plus"/>{lang.part}</Button>
                                    <SelectPartsTableModal data={partList} value={partIds} visible={selectPartModalVisible} onSelect={this.handleSelectPartsChange.bind(this)}
                                                           onShowModal={this.handleCancelSelectPartsModal.bind(this)}/>
                                </div> : ''
                        }

                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.monitoring}>
                        {
                            dimensions && dimensions.length ?
                                <div className="v-process-table-td">
                                    <Table {...dimensionTableParams} pagination={false} size="middle"/>
                                </div> : ''
                        }
                        {
                            isEdit ?
                                <div>
                                    <SelectPointsForm visible={selectDimensionModalVisible} value={dimensions} onShowModal={this.handleCancelSelectDimensionsModal.bind(this)}
                                                      partId={partId} onSelect={this.handleSelectDimensionsChange.bind(this)}/>
                                    <Button onClick={this.handleShowSelectDimensionsModal.bind(this)} style={{fontSize: 12}}><Icon type="plus"/>{lang.monitoring}</Button>
                                </div> : ''
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.type} required>
                        {
                            isEdit ?
                                <Select placeholder={lang.pleaseSelectType} value={issueType} onChange={this.handleSelectIssueTypeChange.bind(this)}>
                                    {loopSelect(issueTypes,'name')}
                                </Select> : <div>{issueType}</div>
                        }
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.issueDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox isEdit={isEdit} data={issueDescription} onChange={this.handleSetIssueDescriptionChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.distributePerson} required>
                        {
                            isEdit ?
                                <Select placeholder={lang.pleaseSelectDistributePerson} value={distributePersonId ? distributePersonId + '' : distributePersonId}
                                        onChange={this.handleSelectDistributePersonIdChange.bind(this)}>
                                    {loopSelect(distributePersons,'id')}
                                </Select> : <div>{distributePersonName}</div>
                        }
                    </FormItem>
                    {
                        isEdit ?
                            <FormItem {...formItemLayoutNotLabel}>
                                <div className="v-toolbar">
                                    <Button onClick={this.handleSubmitRaiseIssueFormData.bind(this)}>{lang.submit}</Button>
                                    <Button onClick={this.handleSaveRaiseIssueFormDataDraft.bind(this)}>{lang.saveDraft}</Button>
                                </div>
                            </FormItem> : ''
                    }
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            let parts = this.getPartByPartId(formData.parts);
            if (parts && typeUtility.isString(parts)) {
                parts = jsonUtility.parse(parts);
            }
            this.setState({
                shopId: formData.shopId || undefined,
                parts: formData.parts || [],
                occurrenceTime: formData.occurrenceTime || null,
                vehicleModel: formData.vehicleModel || null,
                distributePersonId: formData.distributePersonId || null,
                issueType: formData.issueType || null,
                dimensions: parts.dimensions,
                issueDescription: formData.issueDescription || {},
                partId: parts.modelId,
            });
        }
    }

    handleSetVehicleModelChange(e){
        this.setState({
            vehicleModel: e.target.value
        });
    }

    handleSetOccurrenceTimeChange(date,string){
        this.setState({
            occurrenceTime: string || null
        });
    }

    handleSetIssueDescriptionChange(description){
        this.setState({
            issueDescription: description
        });
    }

    settingRowStyle(value){
        const {partId} = this.state;
        let className = '';
        if(partId == value.key){
            className = 'v-table-tr';
        }
        return className;
    }


    handleDeletePartClick(data){
        const {lang} = this.props;
        confirm({
            title: lang.sureDeleteSelectedPart,
            onOk:()=>{
                const {parts} = this.state;
                if(parts && parts.length){
                    let newList = [].concat(parts);
                    if(parts.length){
                        parts.forEach((part,index) => {
                            if(data.key == part.id){
                                newList.splice(index,1);
                            }
                        });
                    }
                    this.setState({
                        parts: newList
                    });
                }
            },
            onCancel() {},
        });
    }

    handleDeleteDimensionClick(data){
        const {lang} = this.props;
        confirm({
            title: lang.sureDeleteSelectedDimension,
            onOk:()=>{
                const {partId,dimensions,parts} = this.state;
                if(partId && dimensions){
                    let newList = [].concat(dimensions);
                    if(dimensions.length){
                        dimensions.forEach((dimension,index) => {
                            if(data.key == dimension.id){
                                newList.splice(index,1);
                            }
                        });
                    }
                    let newParts = [];
                    if(parts && parts.length){
                        newParts = [].concat(parts);
                        newParts.forEach(part => {
                            if(part.id == partId){
                                part.dimensions = newList;
                            }
                        });
                    }
                    this.setState({
                        dimensions: newList,
                        parts: newParts
                    });
                }
            },
            onCancel() {},
        });
    }

    getPartByPartId(parts,partId){
        let dimensions = [],modelId = partId;
        if(parts && parts.length){
            if(partId){
                parts.forEach(part => {
                    if(part.id == partId){
                        dimensions = part.dimensions;
                    }
                });
            }else{
                modelId = parts[0].id;
                dimensions = parts[0].dimensions;
            }
        }
        return {dimensions,modelId};
    }

    handleSelectDistributePersonIdChange(selectedKey){
        this.setState({
            distributePersonId: selectedKey ? parseInt(selectedKey,10) : selectedKey
        });
    }

    handleSelectPartsTableRow(row){
        const {parts} = this.state;
        const part = this.getPartByPartId(parts,row.key);
        this.setState({
            partId: row.key,
            dimensions: part.dimensions
        });
    }

    handleSelectIssueTypeChange(selectedKeys){
        this.setState({
            issueType: selectedKeys
        });
    }

    handleShowSelectDimensionsModal(){
        const {lang} = this.props;
        const {partId} = this.state;
        if(!partId){
            Modal.error({
                title: lang.noSelectedPart
            });
            return;
        }
        this.setState({
            selectDimensionModalVisible: true
        });
    }

    handleCancelSelectDimensionsModal(visible){
        this.setState({
            selectDimensionModalVisible: visible
        });
    }

    handleSelectDimensionsChange(selectedKeys,selectedRows){
        const {parts,partId} = this.state;
        let newParts = [],dimensions = [];
        if(selectedRows && selectedRows.length){
            selectedRows.forEach(row => {
                dimensions.push({
                    id: row.key,
                    name: row.name
                });
            });
        }
        if(parts && parts.length){
            newParts = [].concat(parts);
            newParts.forEach(part => {
                if(part.id == partId){
                    part.dimensions = dimensions;
                }
            });
        }
        this.setState({
            parts: newParts,
            dimensions: dimensions
        });
    }

    handleSelectPartsChange(values){
        const {parts} = this.state;
        let newList = [];
        if(values && values.length){
            values.forEach(value => {
                if(parts && parts.length){
                    newList = [].concat(parts);
                    const isExist = parts.isExistObj('id',value);
                    if(!isExist){
                        newList.push({id: value});
                    }
                }else{
                    newList.push({id: value});
                }
            });
        }
        this.setState({
            parts: newList
        });
    }

    handleShowSelectPartsModal(){
        this.setState({
            selectPartModalVisible: true
        });
    }

    handleCancelSelectPartsModal(visible){
        this.setState({
            selectPartModalVisible: visible
        });
    }

    handleSelectShopsChange(value){
        this.setState({
            shopId: value ? parseInt(value,10) : value
        });
    }

    getShopsOrPartsList(){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partList = [],shopList = [];
        let shopName = '';
        function trimParts(groups,parentName) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
                if(parentName){
                    shopName = parentName + '/' + code
                }else{
                    shopName = code;
                }
                if(type == 'shop'){
                    shopList.push({
                        key: id,
                        id: id,
                        name: shopName
                    });
                }else if(type == 'part'){
                    partList.push({
                        key: id,
                        id: id,
                        name: code
                    });
                }
                if(subGroups){
                    trimParts(subGroups,shopName);
                }
            });
        }
        trimParts(groups);
        return {shopList,partList};
    }

    handleSubmitRaiseIssueFormData(){
        const {onChange,lang} = this.props;
        const {issueType,distributePersonId,occurrenceTime,vehicleModel} = this.state;
        if(!occurrenceTime){
            Modal.error({
                title: lang.occurrenceTimeNotNull
            });
            return;
        }
        if(!vehicleModel){
            Modal.error({
                title: lang.vehicleModelNotNull
            });
            return;
        }
        if(!issueType){
            Modal.error({
                title: lang.issueTypeNotNull
            });
            return;
        }
        if(!distributePersonId){
            Modal.error({
                title: lang.distributePersonNotNull
            });
            return;
        }
        if(onChange){
            const issue = this.trimRaiseIssue();
            const raiseIssue = Object.assign({},issue,{raiseRejectReason: null});
            onChange(raiseIssue);
        }
    }

    handleSaveRaiseIssueFormDataDraft(){
        const {onSave} = this.props;
        if(onSave){
            const issue = this.trimRaiseIssue();
            onSave(issue);
        }
    }

    trimRaiseIssue(){
        const {formData} = this.props;
        const {shopId,parts,issueType,distributePersonId,issueDescription,occurrenceTime,vehicleModel} = this.state;
        let newData = {shopId,parts,issueType,distributePersonId,issueDescription,occurrenceTime,vehicleModel};
        if(formData){
            newData = Object.assign({},formData,newData);
        }
        if (newData.parts && typeUtility.isObject(newData.parts)) {
            newData.parts = jsonUtility.stringify(newData.parts);
        }
        return newData;
    }
}

export default reduxUtility.connectComponent({
    component: PoseProblemBox,
    stateProps: [
        'lang',
        'models',
        'groups',
        'users',
        'issueTypesOrReasons'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listIssueTypesOrReasonsRequest'
    ]
});