/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CorrelationGrid from '../components/CorrelationGrid';
import * as correlationApi from '../apis/correlationApi';
import  QueryForm from  '../components/QueryForm';
import * as typeUtility from '../utilities/typeUtility';

import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal
} from 'antd';
const RadioGroup = Radio.Group;

class CorrelationPage extends Component {
    render() {
        const {lang} = this.props;
        return <div>
            <Row>
                <Col span="24">
                    显示前<InputNumber min={1} max={10} defaultValue={this.state.topN}
                                    onChange={this.onTopNChanged.bind(this)}/>个测点
                    显示系数大于<InputNumber min={1} max={10} defaultValue={this.state.greatThan}
                                       onChange={this.onGreatThanChanged.bind(this)}/>的测点
                    相关性：
                    <RadioGroup onChange={this.onPositiveChanged.bind(this)} value={this.state.isPositive}
                                defaultValue={this.state.isPositive}>
                        <Radio key="true" value={true}>正相关性</Radio>
                        <Radio key="false" value={false}>负相关性</Radio>
                    </RadioGroup>
                    <Button type="primary" onClick={this.showModal.bind(this)}>样本设置</Button>
                    测点名称：<Input placeholder="测点名称" style={{width:100}} value={this.state.name}
                                onChange={this.handleNameChanged.bind(this)}/>
                    <Button type="primary"
                            onClick={this.handleQueryClick.bind(this)}
                            style={{ width: 120 }}>{lang.query}</Button>
                </Col>
            </Row>
            <Row>
                <Col span="24">
                    <CorrelationGrid correlationData={this.state.correlationData}></CorrelationGrid>
                </Col>
            </Row>
            <Modal title="查询框" visible={this.state.queryFormVisible} footer=""
                   onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <QueryForm lang={lang} handleDataQuery={this.handleQuery.bind(this)}></QueryForm>
            </Modal>

        </div>
    }

    handleNameChanged(value) {
        this.setState({name: value});
    }

    handleQueryClick() {
        const modelId = this.getModelId(this.props);
        if (modelId) {
            this.handleQueryCorrelationData(modelId);
        }
    }

    onTopNChanged(value) {
        this.setState({topN: value});
    }

    onGreatThanChanged(value) {
        this.setState({topN: value});
    }

    onPositiveChanged(e) {
        this.setState({
            isPositive: e.target.value,
        });
    }

    showModal() {
        this.setState({
            queryFormVisible: true,
        });
    }

    handleOk() {
        this.setState({
            queryFormVisible: false,
        });
    }

    handleCancel(e) {
        this.setState({
            queryFormVisible: false,
        });
    }

    handleQuery(measuredAtFrom, measuredAtTo, limit, codes) {
        this.setState({
            measuredAtFrom: measuredAtFrom,
            measuredAtTo: measuredAtTo,
            limit: limit,
            codes: codes,
        }, ()=> {
            const modelId = this.getModelId(this.props);
            if (modelId) {
                this.handleQueryCorrelationData(modelId);
            }
        });
    }

    handleQueryCorrelationData(modelId) {
        let options = this._handleQuery(modelId);
        console.log("options", options);
        let correlationData = correlationApi.getCorrelationData(options).then(({response, body}) => {
            this.setState({correlationData: body.correlationData});
        });
    }

    _handleQuery(modelId) {
        let options = {
            partId: modelId,
            limit: this.state.limit,
            codes: this.state.codes
        };
        if (this.state.measuredAtFrom) {
            options.measuredAtFrom = this.state.measuredAtFrom;
        }
        if (this.state.measuredAtTo) {
            options.measuredAtTo = this.state.measuredAtTo;
        }
        if (this.state.topN) {
            options.topN = this.state.topN;
        }
        if (this.state.greatThan) {
            options.greatThan = this.state.greatThan;
        }
        options.isPositive = this.state.isPositive;
        if (this.state.name) {
            options.name = this.state.name;
        }
        return options;
    }

    componentWillReceiveProps(nextProps) {
        const modelId = this.getModelId(nextProps);
        if (modelId) {
            this.handleQueryCorrelationData(modelId);
        }
    }

    getModelId(props) {
        const {partCatalogCurrentNode, featureCurrentNode} = props.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = props;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        return modelId;
    }

    constructor() {
        super();
        this.state = {
            partId: 0,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            correlationData: null,
            topN: 3,
            greatThan: 0.5,
            queryFormVisible: false,
            isPositive: false,
            name: null,
        };
    }

}

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
