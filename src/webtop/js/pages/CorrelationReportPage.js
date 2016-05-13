/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import CorrelationGrid from '../components/CorrelationGrid';
import * as correlationApi from '../apis/correlationApi';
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

class CorrelationPage extends Component {
    render() {
        const {lang} = this.props;
        return <div>
            <Row>
                <Col span="24">
                    <CorrelationGrid correlationData={this.state.correlationData}></CorrelationGrid>
                </Col>
            </Row>
        </div>
    }

    componentWillMount() {
        let options = this._handleQuery();
        console.log(options);
        let correlationData = correlationApi.getCorrelationData(options).then(({response, body}) => {
            this.setState({correlationData: body.correlationData});
        });
    }

    _handleQuery() {
        const {location}=this.props;
        let options = {
            partId: location.query.partId,
            limit: location.query.limit,
            codes: location.query.codes,
        };
        if (location.query.measuredAtFrom) {
            options.measuredAtFrom = location.query.measuredAtFrom;
        }
        if (location.query.measuredAtTo) {
            options.measuredAtTo = location.query.measuredAtTo;
        }
        if (location.query.topN) {
            options.topN = location.query.topN;
        }
        if (location.query.greatThan) {
            options.greatThan = location.query.greatThan;
        }
        options.isPositive = location.query.isPositive;
        if (location.query.name) {
            options.name = location.query.name;
        }
        return options;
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
            topNChecked: true,
            topN: 3,
            greatThan: 0.5,
            greatThanChecked: false,
            queryFormVisible: false,
            isPositive: false,
            name: null,
        };
    }
}

export
default
reduxUtility
    .connectComponent({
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
