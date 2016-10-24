/**
 * Created by benyue.liu on 2016/10/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Modal,Steps,Menu,Input,Button,Form,Select,Table,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;

import IssueDescriptionBox from './IssueDescriptionBox';
import SelectPartsTableModal from '../components/SelectPartsTableModal';
import SelectPointsForm from '../components/SelectPointsForm';

class PoseProblemBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            shopIds: [],
            parts: [],
            partIds: [],
            issueType: [],
            dimensions: [],
            analyzePersonId: undefined,
            selectPartModalVisible: false,
            selectDimensionModalVisible: false,
            partId: '',
        };
    }

    render(){
        const {lang,style,formData} = this.props;
        const {partIds,shopIds,dimensions,partId,issueType,analyzePersonId,selectPartModalVisible,selectDimensionModalVisible} = this.state;
        const shopList = this.getShopsOrPartsList('shop');
        const partList = this.getShopsOrPartsList('part');
        const loopSelect = data => data.map((item) => {
            return <Option key={item.id}>{item.name}</Option>;
        });
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        const dimensionColumns = [{
            title: lang.monitoring,
            dataIndex: 'name'
        }];
        const partColumns = [{
            title: lang.part,
            dataIndex: 'name'
        }];
        const partDataSource = [];
        if(partList){
            partList.forEach(part => {
                if(partIds && partIds.indexOf(part.id) != -1){
                    partDataSource.push(part)
                }
            });
        }
        let dimensionDataSource = [];
        if(dimensions){
            dimensionDataSource = dimensions;
        }
        const tableStyle = {
            maxHeight: '200px'
        };
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.shop}>
                        <Select multiple placeholder={lang.pleaseSelectShop} value={shopIds} onChange={this.handleSelectShopsChange.bind(this)}>
                            {loopSelect(shopList)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.part}>
                        {
                            partIds && partIds.length ?
                                <div className="v-problem-process-dimensions-table">
                                    <Table columns={partColumns} dataSource={partDataSource} scroll={{x:false,y:true}} pagination={false} size="middle"
                                            bodyStyle={tableStyle} onRowClick={this.handleSelectPartsTableRow.bind(this)}/>
                                </div> : ''
                        }
                        <Button onClick={this.handleShowSelectPartsModal.bind(this)} style={{fontSize: 12}}><Icon type="plus"/>{lang.part}</Button>
                        <SelectPartsTableModal data={partList} value={partIds} visible={selectPartModalVisible} onSelect={this.handleSelectPartsChange.bind(this)}
                                               onShowModal={this.handleCancelSelectPartsModal.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.monitoring}>
                        {
                            dimensions && dimensions.length ?
                                <div className="v-problem-process-dimensions-table">
                                    <Table columns={dimensionColumns} bodyStyle={tableStyle} dataSource={dimensionDataSource} scroll={{x:false,y:true}} pagination={false} size="middle"/>
                                </div> : ''
                        }
                        <SelectPointsForm pointsVisible={selectDimensionModalVisible} lang={lang} onShowModal={this.handleCancelSelectDimensionsModal.bind(this)}
                                          partId={partId} onSelect={this.handleSelectDimensionsChange.bind(this)}/>
                        <Button onClick={this.handleShowSelectDimensionsModal.bind(this)} style={{fontSize: 12}}><Icon type="plus"/>{lang.monitoring}</Button>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.type}>
                        <Select placeholder={lang.pleaseSelectType} value={issueType} onChange={this.handleSelectIssueTypeChange.bind(this)}>
                            {loopSelect(shopList)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.issueDescription} style={{lineHeight: 0}}>
                        <IssueDescriptionBox data={formData ? formData.issueDescription : {}}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.analyzePerson}>
                        <Select placeholder={lang.pleaseSelectAnalyzePerson} value={analyzePersonId} onChange={this.handleSelectAnalyzePersonIdChange.bind(this)}>
                            {loopSelect(shopList)}
                        </Select>
                    </FormItem>
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            const parts = this.getPartByPartId(formData.parts);
            this.setState({
                shopIds: formData.shopIds || [],
                parts: formData.parts || [],
                partIds: parts.partIds,
                dimensions: parts.dimensions,
                partId: parts.modelId,
            });
        }
    }

    getPartByPartId(parts,partId){
        let dimensions = [],partIds = [],modelId = partId;
        if(parts && parts.length){
            if(partId){
                parts.forEach(part => {
                    partIds.push(part.id);
                    if(part.id == partId){
                        dimensions = part.dimensions;
                    }
                });
            }else{
                modelId = parts[parts.length - 1].id;
                dimensions = parts[parts.length - 1].dimensions;
            }
        }
        return {dimensions,partIds,modelId};
    }

    handleSelectAnalyzePersonIdChange(selectedKeys){
        this.setState({
            analyzePersonId: selectedKeys
        });
    }

    handleSelectPartsTableRow(row){
        this.setState({
            partId: row.key
        });
    }

    handleSelectIssueTypeChange(selectedKeys){
        console.log('issueType',selectedKeys);
        this.setState({
            issueType: selectedKeys
        });
    }

    handleShowSelectDimensionsModal(){
        this.setState({
            selectDimensionModalVisible: true
        });
    }

    handleCancelSelectDimensionsModal(visible){
        this.setState({
            selectDimensionModalVisible: visible
        });
    }

    handleSelectDimensionsChange(selectedRows){
        this.setState({
            dimensions: selectedRows
        });
    }

    handleSelectPartsChange(values){
        this.setState({
            partIds: values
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

    handleSelectShopsChange(values){
        this.setState({
            shopIds: values
        });
    }

    getShopsOrPartsList(groupType){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        const partsList = [],shopsList = [];
        function trimParts(groups,groupType,parentCode) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    code = group.get('code'),
                    subGroups = group.get('subGroups');
                if(type == 'shop' && groupType == 'shop'){
                    shopsList.push({
                        key: id,
                        id: id,
                        name: parentCode ? `${parentCode}-${code}` : code
                    });
                }else if(type == 'part' && groupType == 'part'){
                    partsList.push({
                        key: id,
                        id: id,
                        name: parentCode ? `${parentCode}-${code}` : code
                    });
                    return;
                }
                if(subGroups){
                    trimParts(subGroups,groupType,code);
                }
            });
        }
        trimParts(groups,groupType);
        if(groupType == 'part'){
            return partsList;
        }else if(groupType == 'shop'){
            return shopsList;
        }else{
            return [];
        }
    }
}

export default reduxUtility.connectComponent({
    component: PoseProblemBox,
    stateProps: [
        'lang',
        'models',
        'groups'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});