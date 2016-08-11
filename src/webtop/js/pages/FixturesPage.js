/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';
import FixturesMenu from '../components/FixturesMenu';

function getNavData(url,lang){
    return [{
        name: 'calibrations',
        url: url + 'calibrations',
        label: lang.calibrationRecord
    },{
        name: 'adjustments',
        url: url + 'adjustments',
        label: lang.adjustmentRecord
    },{
        name: 'relatedDimensions',
        url: url + 'relatedDimensions',
        label: lang.relatedDimension
    },{
        name: 'relatedParts',
        url: url + 'relatedParts',
        label: lang.relatedPart
    }];
}

class FixturesPage extends Component {

    render(){
        const {routes,lang,params} = this.props;
        const {fixtureId} = params;
        let url = this.getUrl();
        const data = getNavData(url,lang);
        let fixtureHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            fixtureHtml = <div>
                {this.props.children}
            </div>;
        }
        return(
            <div className="v-show-left-menu">
                <div className="v-page-content">
                    <ThreeLevelNav data={data} routes={routes} context={this.context} params={fixtureId}></ThreeLevelNav>
                    <div className="v-chart-page">
                        <div className="v-fixtureId-menu">
                            <FixturesMenu urlParams={params} context={this.context} routes={routes}></FixturesMenu>
                        </div>
                        {fixtureHtml}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes,lang,params} = this.props;
        if(routes && routes.length == 2){
            let url = this.getUrl();
            const data = getNavData(url,lang);
            let path = data[0].url;
            this.context.router.push(path);
        }
    }

    getUrl(){
        const {shopId,stationId,fixtureId} = this.props.params;
        const {routes} = this.props;
        let url = `/shops/${shopId}/stations/`;
        if(stationId && !isNaN(parseInt(stationId))){
            url = `/shops/${shopId}/stations/${stationId}/fixtures/`;
        }
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            url = `/shops/${shopId}/stations/${stationId}/fixtures/${fixtureId}/`;
        }
        return url;
    }
}

FixturesPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturesPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});