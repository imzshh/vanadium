/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class FixturesIndexPage extends Component {

    constructor(props){
        super(props);
        this.fixtureNodeId = null;
        this.fixturesRequestFlag = true;
    }

    render(){
        const {lang} = this.props;
        return(
            <div className="v-no-fixture-prompt">
                {lang.noFixturesData}
            </div>
        )
    }

    componentWillMount(){
        const {fixtures, listFixturesRequest} = this.props;
        if ((!fixtures || !fixtures.count()) && this.fixturesRequestFlag) {
            listFixturesRequest();
            this.fixturesRequestFlag = false;
        }else{
            const {shopId,stationId} = this.props.params;
            this.loop(this.props,fixtures);
            if(this.fixtureNodeId){
                const url = `/shops/${shopId}/stations/${stationId}/fixtures/${this.fixtureNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {fixtures} = nextProps;
        if ((!fixtures || !fixtures.count()) && this.fixturesRequestFlag) {
            this.props.listGroupsRequest();
            this.fixturesRequestFlag = false;
        }else{
            const {shopId,stationId} = nextProps.params;
            this.loop(nextProps,fixtures);
            if(this.fixtureNodeId){
                const url = `/shops/${shopId}/stations/${stationId}/fixtures/${this.fixtureNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    loop(nowProps,fixtures){
        const {shopId,stationId} = nowProps.params;
        if (!fixtures || !fixtures.count()) {
            return null;
        }
        fixtures.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'shop' && fixture.get('id') == shopId){
                this.getShopsChildrens(subGroups,stationId);
            }
            this.loop(nowProps,subGroups);
        });
    };

    getShopsChildrens(array,stationId){
        if(!array){
            return [];
        }
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'productStation' && item.get('id') != stationId){
                return;
            }
            if(type == 'fixture' && !this.fixtureNodeId){
                this.fixtureNodeId = item.get('id');
            }
            if(subGroups && type != 'fixture'){
                this.getShopsChildrens(subGroups,stationId);
            }
        });
    }
}

FixturesIndexPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturesIndexPage,
    stateProps: [
        'fixtures',
        'lang'
    ],
    actionProps: [
        'listFixturesRequest'
    ]
});