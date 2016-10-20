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

class PoseProblemBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            shopIds: [],
            parts: [],
            partIds: [],
            issueType: [],
            dimensionIds: [],
            analyzePersonId: null,
            partId: '',
        };
    }

    render(){
        const {lang,style} = this.props;
        const {partIds,shopIds,dimensionIds,partId,issueType,analyzePersonId} = this.state;
        const shopList = this.getShopsOrPartsList('shop');
        const partList = this.getShopsOrPartsList('part');
        const loopSelect = data => data.map((item) => {
            return <Option key={item.id}>{item.name}</Option>;
        });
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset: 1}
        };
        const rowSelection = {
            onChange: this.handleSelectDimensionsChange.bind(this)
        };
        const columns = [{
            title: lang.monitoringName,
            dataIndex: 'name'
        }];
        const dataSource = this.getDataSource(partId);
        return (
            <div style={style}>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.part}>
                        <Select multiple placeholder={lang.pleaseSelectPart} value={partIds} onChange={this.handleSelectPartsChange.bind(this)}>
                            {loopSelect(partList)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.monitoring}>
                        <div className="v-problem-process-dimensions-table">
                            <Table rowSelection={rowSelection} columns={columns} dataSource={dataSource} scroll={{x:false,y:200}} pagination={false} size="middle"/>
                        </div>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.shop}>
                        <Select multiple placeholder={lang.pleaseSelectShop} value={shopIds} onChange={this.handleSelectShopsChange.bind(this)}>
                            {loopSelect(shopList)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.type}>
                        <Select placeholder={lang.pleaseSelectType} value={issueType} onChange={this.handleSelectIssueTypeChange.bind(this)}>
                            {loopSelect(shopList)}
                        </Select>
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

    shouldComponentUpdate(nextProps,nextState){
        let isUpdate = true;
        if(nextState.dimensionIds != this.state.dimensionIds){
            isUpdate = false;
        }
        return isUpdate;
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            const parts = this.getPartByPartId(formData.parts);
            this.setState({
                shopIds: formData.shopIds || [],
                parts: formData.parts || [],
                partIds: parts.partIds,
                dimensionIds: parts.dimensionIds,
                partId: parts.modelId,
            },() => {
                this.getDimensionsOfModelDetailByPartId(nowProps,parts.modelId);
            });
        }
    }

    getDimensionsOfModelDetailByPartId(nowProps,modelId){
        const {models} = nowProps;
        if(modelId){
            const model = models.getById(modelId);
            if(model){
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({modelId});
                }
            }
        }
    }

    getPartByPartId(parts,partId){
        let dimensionIds = [],partIds = [],modelId = partId;
        if(parts && parts.length){
            if(partId){
                parts.forEach(part => {
                    partIds.push(part.id);
                    if(part.id == partId){
                        dimensionIds = part.dimensionIds;
                    }
                });
            }else{
                modelId = parts[parts.length - 1].id;
                dimensionIds = parts[parts.length - 1].dimensionIds;
            }
        }
        return {dimensionIds,partIds,modelId};
    }

    handleSelectAnalyzePersonIdChange(selectedKeys){
        this.setState({
            analyzePersonId: selectedKeys
        });
    }

    handleSelectIssueTypeChange(selectedKeys){
        console.log('issueType',selectedKeys);
        this.setState({
            issueType: selectedKeys
        });
    }

    handleSelectDimensionsChange(selectedKeys){
        this.setState({
            dimensionIds: selectedKeys
        });
    }

    handleSelectPartsChange(values){
        this.setState({
            partIds: values,
            partId: values[0]
        },() => {
            this.getDimensionsOfModelDetailByPartId(this.props,values[0]);
        });
    }

    handleSelectShopsChange(values){
        this.setState({
            shopIds: values
        });
    }

    getDataSource(modelId){
        const {models} = this.props;
        let dimensions = [],dataSource = [];
        if(!modelId){
            return [];
        }
        const model = models.getById(modelId);
        if(model){
            dimensions = model.get('dimensions');
        }
        if(dimensions){
            dimensions.forEach(dimension => {
                const featureName = dimension.get('code');
                const dimensionObj = {
                    name: featureName,
                    key: dimension.get('id')
                };
                dataSource.push(dimensionObj);
            });
        }
        return dataSource;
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
                        id: id,
                        name: parentCode ? `${parentCode}-${code}` : code
                    });
                }else if(type == 'part' && groupType == 'part'){
                    partsList.push({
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