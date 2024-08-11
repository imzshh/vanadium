// 系统功能树

import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Table, Button, Radio, Row, Col } from 'antd';
import SelectPointsForm from '../components/SelectPointsForm';

const RadioGroup = Radio.Group;

class ActivityTargetsFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            pointsVisible: false,
            pointId: '',
        };
    }

    render() {
        let { lang, targets, dimensions, modelId } = this.props;
        let { pointsVisible, pointId } = this.state;
        let points = this.handleGetPointsList(targets, dimensions);

        const tableStyle = {
            marginTop: 5,
            height: 200,
            overflow: 'auto',
        };

        const dimensionIds = [];
        const pointItems = [];
        if (points && points.length) {
            points.forEach((item) => {
                let selectedStyle = '';
                if (item.key == pointId) {
                    selectedStyle = 'v-dimension-item-selected';
                }
                dimensionIds.push(item.key);
                pointItems.push(
                    <li className={`v-dimension-item ${selectedStyle}`} key={item.key} onClick={() => this.handleSelectPoint(item)}>
                        {item.name}
                    </li>,
                );
            });
        } else {
            tableStyle.paddingTop = 50;
            tableStyle.textALign = 'center';
        }

        return (
            <div>
                <Row type="flex">
                    <Col span="6">
                        <Button onClick={this.handleAddPoints.bind(this)}>{lang.add}</Button>
                        <SelectPointsForm
                            visible={pointsVisible}
                            value={dimensionIds}
                            partId={modelId}
                            onSelect={this.handleSelectedPoints.bind(this)}
                            onCancel={this.handleDisplayModal.bind(this)}
                        />
                    </Col>
                    <Col span="6">
                        <Button onClick={this.handlerRemovePoint.bind(this)}>{lang.remove}</Button>
                    </Col>
                </Row>
                {points && points.length ? <ul style={tableStyle}>{pointItems}</ul> : <div style={tableStyle}>{lang.noPointSelect}</div>}
            </div>
        );
    }

    componentWillReceiveProps(nextProps) {
        let oldModelId = this.props.modelId;
        let newModelId = nextProps.modelId;
        if (oldModelId != newModelId) {
            const { parts } = nextProps;
            const model = parts.getById(newModelId);
            if (model) {
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({ modelId: newModelId });
                }
            }
        }

        if (this.props.targets !== nextProps.targets) {
            this.originalTargets == null;
        }
    }

    handleGetPointsList(targets, dimensions) {
        let dataSource = [];
        if (targets && dimensions) {
            targets.forEach((item) => {
                if (item.type == 'Dimension') {
                    dimensions.forEach((dimension) => {
                        let id = dimension.get('id');
                        if (item.id == id) {
                            let featureName = dimension.get('code');
                            let obj = {
                                name: featureName,
                                key: dimension.get('id'),
                            };
                            dataSource.push(obj);
                        }
                    });
                }
            });
        }
        return dataSource;
    }

    handleAddPoints() {
        this.setState({
            pointsVisible: true,
        });
    }

    handleDisplayModal() {
        this.setState({
            pointsVisible: false,
        });
    }

    handleSelectedPoints(selectedKeys) {
        let { targets, onTargetsChange } = this.props;
        let pointList = targets ? [].concat(targets) : [];

        selectedKeys &&
            selectedKeys.forEach((key) => {
                let index = this.handleGetPointsIndex(pointList, key);
                if (index === -1) {
                    let obj = {
                        type: 'Dimension',
                        id: key,
                    };
                    pointList.push(obj);
                }
            });
        this.setState(
            {
                pointsVisible: false,
            },
            () => {
                onTargetsChange && onTargetsChange(pointList);
            },
        );
    }

    handleGetPointsIndex(points, key) {
        if (points && points.length) {
            let len = points.length,
                i = 0;
            for (i; i < len; i++) {
                if (points[i].id == key) {
                    return i;
                }
            }
        }
        return -1;
    }

    handlerRemovePoint() {
        const { targets, onTargetsChange } = this.props;
        const { pointId } = this.state;
        let pointList = targets ? [].concat(targets) : [];
        if (pointId) {
            let index = this.handleGetPointsIndex(pointList, pointId);
            if (index !== -1) {
                pointList.splice(index, 1);
                onTargetsChange && onTargetsChange(pointList);
            }
        }
    }

    handleSelectPoint(e) {
        this.setState({
            pointId: e.key,
        });
    }
}

export default reduxUtility.connectComponent({
    component: ActivityTargetsFormControl,
    stateProps: ['lang', 'appState', 'parts', 'regions', 'dimensions'],
    actionProps: ['getModelDetailRequest'],
});
