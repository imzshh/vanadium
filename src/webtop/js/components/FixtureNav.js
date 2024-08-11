/**
 * Created by Administrator on 2016-7-25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import LinesSwitch from '../components/LinesSwitch';
import NavMenu from '../components/NavMenu';
import { Icon } from 'antd';

function getNavData(url, lang) {
    return [
        {
            id: 'stationFixturesReport',
            url: url + '/stationFixturesReport',
            name: lang.frockChart,
        },
        {
            id: 'fixtures',
            url: url + '/fixtures',
            name: lang.benchmark,
        },
    ];
}

class FixtureNav extends Component {
    render() {
        const { lang, context, urlParams, routes, showFixtureCascader, onGetStationId } = this.props;
        let url = this.getFixtureUrl();
        let data = getNavData(url, lang);
        let current = '';
        if (data && data.length) {
            data.forEach((item) => {
                if (routes && routes[2] && routes[2].path.indexOf(item.id) != -1) {
                    current = item.id;
                }
            });
        }

        return (
            <div className="v-second-nav">
                {!showFixtureCascader && (
                    <div>
                        <div className="v-middle-logo" onClick={this.handleClick.bind(this)}>
                            <a>
                                <Icon type="bars"></Icon>
                            </a>
                        </div>
                        <div className="v-second-switch">
                            <LinesSwitch urlParams={urlParams} context={context} routes={routes} onChange={onGetStationId}></LinesSwitch>
                        </div>
                    </div>
                )}
                <div className="v-second-menu">
                    <NavMenu data={data} current={current} routes={routes} routeLevel={2} context={context}></NavMenu>
                </div>
            </div>
        );
    }

    getFixtureUrl() {
        const { urlParams } = this.props;
        const { stationId } = urlParams;
        let url = `/stations`;
        if (stationId) {
            url = url + `/${stationId}`;
        }
        return url;
    }

    handleClick() {
        const { onShowFixturesTree } = this.props;
        onShowFixturesTree && onShowFixturesTree();
    }
}

export default reduxUtility.connectComponent({
    component: FixtureNav,
    stateProps: ['lang'],
    actionProps: [],
});
