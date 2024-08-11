/**
 * Created by Administrator on 2016-7-25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Cascader } from 'antd';

class LinesSwitch extends Component {
    constructor(props) {
        super(props);
        this.stationIdNodes = null;
        this.fixtureNodeId = null;
    }

    render() {
        const { stations, urlParams } = this.props;
        const { stationId } = urlParams;
        let nodes = [];
        const loop = (stations) => {
            stations &&
                stations.map((station) => {
                    if (!this.stationIdNodes) {
                        this.stationIdNodes = station.get('id');
                    }
                    nodes.push({
                        label: station.get('name'),
                        value: 'productStation_' + station.get('id'),
                    });
                });
        };

        loop(stations);

        let defaultValue = this.settingDefaultValue(nodes, stationId);
        return (
            <Cascader
                value={defaultValue}
                options={nodes}
                style={{ width: '200px' }}
                changeOnSelect
                onChange={this.handleChange.bind(this)}
                allowClear={false}
            ></Cascader>
        );
    }

    componentWillMount() {
        const { stationGroups, stations, listStationsRequest } = this.props;
        if (!stationGroups || !stationGroups.count() || !stations || !stations.count()) {
            listStationsRequest();
        }
    }

    componentDidUpdate(nextProps) {
        const { onChange } = nextProps;
        const { stationId } = nextProps.urlParams;
        if (!stationId) {
            if (this.stationIdNodes) {
                if (onChange) {
                    onChange(this.stationIdNodes);
                }
            }
        }
    }

    settingDefaultValue(nodes, stationId) {
        let station = [];
        nodes.forEach((line, lineIndex) => {
            let productStationNodes = line.children;
            if (productStationNodes && productStationNodes.length) {
                productStationNodes.forEach((productStation, index) => {
                    if (stationId && productStation.value == 'productStation_' + stationId) {
                        station.push(line.value);
                        station.push(productStation.value);
                    }
                });
            }
        });
        return station;
    }

    getShopChildren(array) {
        if (!array) {
            return [];
        }
        let list = [];
        array.forEach((item) => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if (type == 'fixture') {
                return;
            }
            let obj = {
                label: item.get('code'),
                value: type + '_' + item.get('id'),
            };
            if (type == 'productStation' && !this.stationIdNodes) {
                this.stationIdNodes = item.get('id');
            }
            if (subGroups) {
                let children = this.getShopChildren(subGroups);
                if (children.length) {
                    obj.children = children;
                }
            }
            list.push(obj);
        });
        return list;
    }

    handleChange(value) {
        const { onChange } = this.props;
        if (value) {
            value.forEach((item) => {
                let values = item.split('_');
                if (values[0] == 'productStation') {
                    if (onChange) {
                        onChange(values[1]);
                    }
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: LinesSwitch,
    stateProps: ['stationGroups', 'stations', 'lang'],
    actionProps: ['listStationsRequest'],
});
